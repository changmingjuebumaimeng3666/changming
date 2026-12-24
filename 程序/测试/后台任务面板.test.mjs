// 后台任务面板的数据源（2026-12-24）：结构化列表 + 只读接口。
//
// 为什么要有：面板要字段（编号 / 状态 / 跑了多久），模型看的 list_jobs 只要一行字。
// 两种形状必须出自同一份数据——所以 列() 从 列数据() 出，不能各算各的。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 列, 列数据, 设地盘 } from '../插件/后台任务/后台任务.js'
import { 路由表 } from '../../小宿主/宿主/路由表.js'
import { 注册任务 } from '../../小宿主/宿主/路由/任务.js'
import { 设后台服务 } from '../核心/工具.js'

/** 造一个假地盘，把任务表直接写进盘上（不真起进程）。 */
function 造地盘(记录们) {
  const 根 = mkdtempSync(join(tmpdir(), '长命-任务-'))
  const 目录 = join(根, '.临时', '任务')
  mkdirSync(目录, { recursive: true })
  writeFileSync(join(目录, '任务表.json'), JSON.stringify(记录们), 'utf8')
  设地盘(根)
  return 根
}

test('列数据：落盘的任务出字段；进程没了的「跑着」标成中断，时长不给假数', () => {
  const 现在 = Date.now()
  const 根 = 造地盘([
    { 编号: 'job-1', 命令: '跑着的', 出文件: '', 错文件: '', 起于: 现在 - 5000, 止于: null, 状态: '跑着', pid: 999999 },
    { 编号: 'job-2', 命令: '完了的', 出文件: '', 错文件: '', 起于: 现在 - 20000, 止于: 现在 - 10000, 状态: '完了', pid: null },
  ])
  try {
    const 们 = 列数据()
    const 甲 = 们.find((x) => x.编号 === 'job-1')
    const 乙 = 们.find((x) => x.编号 === 'job-2')
    assert.ok(甲 && 乙, '两条都该在')
    assert.equal(甲.跑着, false, '进程没了就不算在跑')
    assert.ok(String(甲.状态).includes('中断'), '状态要写明中断：' + 甲.状态)
    assert.equal(甲.跑了秒, null, '中断的算不出时长，给 null，不编 0 秒')
    assert.equal(乙.跑着, false)
    assert.equal(乙.状态, '完了')
    assert.equal(乙.跑了秒, 10)
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('列：给模型看的一行字，出自同一份数据', () => {
  const 根 = 造地盘([
    { 编号: 'job-3', 命令: '一条命令', 出文件: '', 错文件: '', 起于: Date.now() - 1000, 止于: Date.now(), 状态: '完了', pid: null },
  ])
  try {
    const 字们 = 列()
    assert.equal(字们.length, 1)
    assert.ok(字们[0].includes('job-3') && 字们[0].includes('完了') && 字们[0].includes('一条命令'), 字们[0])
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('/jobs 只读接口：拿得到列表；插件没挂上回空而不是报错', async () => {
  const 表 = new 路由表()
  注册任务(表)
  const 处理 = 表.找('/jobs')
  assert.ok(处理 !== null, '要有 /jobs')

  const 造响应 = () => ({
    码: 0,
    文: '',
    writeHead(码) { this.码 = 码 },
    end(文) { this.文 = 文 },
  })

  // 插件没挂上（取后台服务 默认回 null）：面板照常出，只是空的
  const 冷 = 造响应()
  await 处理({}, 冷)
  const 冷果 = JSON.parse(冷.文)
  assert.equal(冷果.ok, true)
  assert.deepEqual(冷果.任务们, [])

  // 挂上了
  设后台服务(() => ({
    列数据: () => [{ 编号: 'job-x', 命令: 'c', 状态: '跑着', 跑着: true, 跑了秒: 3 }],
    读: (编号) => ({ 编号, 状态: '跑着', 跑了: '3秒', 输出: '半截' }),
  }))
  const 热 = 造响应()
  await 处理({}, 热)
  const 热果 = JSON.parse(热.文)
  assert.equal(热果.ok, true)
  assert.equal(热果.任务们.length, 1)
  assert.equal(热果.跑着, 1, '在跑的数量要一起给')

  // /job：点开看输出
  const 读处理 = 表.找('/job')
  assert.ok(读处理 !== null, '要有 /job')
  const 出 = 造响应()
  await 读处理({}, 出, { searchParams: new URLSearchParams('id=job-x') })
  const 出果 = JSON.parse(出.文)
  assert.equal(出果.ok, true)
  assert.equal(出果.输出, '半截')

  // 没给编号：直说
  const 空 = 造响应()
  await 读处理({}, 空, { searchParams: new URLSearchParams('') })
  assert.equal(JSON.parse(空.文).ok, false)
})