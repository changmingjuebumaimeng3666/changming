// 查运行（2027-01-02）
//
// 验四件事：
//   1. 认 DSH_HOST_ROOT：配置.json 从那儿读，不传 --家 也捞的是那个家，不捞生产那本账；
//   2. 认 DSH_MEM_ROOT / DSH_WORK_ROOT / DSH_LOG_DIR：跟宿主同一个覆盖口径；
//   3. 显式参数（--家）永远优先于环境变量；
//   4. 按号查不到 → 退出码 9（查无此记录），不是 1（1 是「验收不过」）。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { 码 } from '../核心/退出码.js'

const 长命根 = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')
const 查运行 = join(长命根, '程序', '工具', '查运行.mjs')

function 今天() {
  const d = new Date()
  const p = (v) => String(v).padStart(2, '0')
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate())
}

function 造夹具() {
  const 根 = mkdtempSync(join(tmpdir(), '长命-查运行-'))
  const 家 = join(根, '家')
  const 地盘 = join(家, '工作篮')
  const 日志 = join(根, 'logs')
  const 配置根 = join(家, '宿主')
  const 轮 = 990001
  const 运行号 = 'run-20270102-000000-000-99'
  const 账本路 = join(家, '账', '账.jsonl')
  for (const 目 of [
    join(家, '自留地', '日志', '运行'), join(家, '记忆', '审计'), join(家, '审计'),
    join(地盘, '.临时', '任务'), join(家, '账'), 日志, 配置根,
  ]) mkdirSync(目, { recursive: true })
  writeFileSync(join(配置根, '配置.json'), JSON.stringify({ 记忆根: join(家, '记忆'), 地盘 }, null, 2), 'utf8')
  writeFileSync(join(家, '自留地', '日志', '运行', 运行号 + '.json'), JSON.stringify({
    运行号, 轮, 状态: '完成', 退出码: 0, 耗时秒: 1.5, 轮数: 1,
    账本: { 文件: 账本路, 起: 0, 止: 1 },
  }), 'utf8')
  writeFileSync(账本路, JSON.stringify({ 轮, 正文: '这是一条账本' }) + '\n', 'utf8')
  writeFileSync(join(家, '自留地', '日志', '花费-' + 今天() + '.jsonl'), JSON.stringify({ 轮, 花费: 0.1 }) + '\n', 'utf8')
  writeFileSync(join(日志, 今天() + '.jsonl'), JSON.stringify({ 轮, 事件: '宿主日志一行' }) + '\n', 'utf8')
  writeFileSync(join(家, '审计', '沙箱审计.jsonl'), JSON.stringify({ 轮, 动作: '审计一行' }) + '\n', 'utf8')
  writeFileSync(join(地盘, '.临时', '任务', '任务-' + 轮 + '.txt'), '任务输出一段', 'utf8')
  return { 根, 家, 地盘, 日志, 配置根, 轮, 运行号 }
}

function 跑(参们, 环境) {
  return spawnSync(process.execPath, [查运行, ...参们], {
    encoding: 'utf8',
    timeout: 60000,
    env: { ...process.env, DSH_HOST_ROOT: '', DSH_MEM_ROOT: '', DSH_WORK_ROOT: '', DSH_LOG_DIR: '', ...环境 },
  })
}

test('查运行：认 DSH_HOST_ROOT——配置.json 从那儿读，不传 --家 也捞的是那个家', () => {
  const 夹 = 造夹具()
  try {
    const 出 = 跑(['--最近', '--json'], { DSH_HOST_ROOT: 夹.配置根, DSH_LOG_DIR: 夹.日志 })
    assert.equal(出.status, 0, '查运行没出错：\n' + String(出.stderr ?? ''))
    const 体 = JSON.parse(String(出.stdout))
    assert.equal(体.运行号, 夹.运行号, '捞的是 DSH_HOST_ROOT 那个家的记录')
    assert.equal(体.轮, 夹.轮)
    assert.equal(体.状态, '完成')
    assert.equal(体.宿主日志.length, 1, '宿主日志按轮捞回来了')
    assert.equal(体.花费账.length, 1, '花费账捞回来了')
    assert.equal(体.审计.length, 1, '审计捞回来了')
    assert.equal(体.任务输出.length, 1, '任务输出捞回来了')
  } finally { rmSync(夹.根, { recursive: true, force: true }) }
})

test('查运行：认 DSH_MEM_ROOT / DSH_WORK_ROOT / DSH_LOG_DIR——跟宿主同一个覆盖口径', () => {
  const 夹 = 造夹具()
  try {
    // 不设 DSH_HOST_ROOT：配置走默认那份（旧实现就只认它），但环境变量得把路径盖过来。
    const 出 = 跑(['--最近', '--json'], {
      DSH_MEM_ROOT: join(夹.家, '记忆'),
      DSH_WORK_ROOT: 夹.地盘,
      DSH_LOG_DIR: 夹.日志,
    })
    assert.equal(出.status, 0, '查运行没出错：\n' + String(出.stderr ?? ''))
    const 体 = JSON.parse(String(出.stdout))
    assert.equal(体.运行号, 夹.运行号, '捞的是环境变量指的那个家')
  } finally { rmSync(夹.根, { recursive: true, force: true }) }
})

test('查运行：显式 --家 永远优先于 DSH_MEM_ROOT', () => {
  const 夹 = 造夹具()
  const 空家 = mkdtempSync(join(tmpdir(), '长命-查运行-空家-'))
  try {
    const 出 = 跑(['--家', 空家, '--json'], { DSH_MEM_ROOT: join(夹.家, '记忆') })
    assert.equal(出.status, 码.查无此记录, '显式 --家 优先，空家就是查无此记录')
  } finally {
    rmSync(夹.根, { recursive: true, force: true })
    rmSync(空家, { recursive: true, force: true })
  }
})

test('查运行：按号查不到 → 退出码 9（查无此记录），不跟 1（验收不过）撞车', () => {
  const 夹 = 造夹具()
  try {
    const 出 = 跑(['--运行号', 'run-没有这一号', '--json'], {
      DSH_HOST_ROOT: 夹.配置根, DSH_LOG_DIR: 夹.日志,
    })
    assert.equal(码.查无此记录, 9, '查无此记录的号是 9')
    assert.notEqual(码.查无此记录, 码.验收不过, '不能再跟「验收不过」的 1 撞')
    assert.equal(出.status, 9, '查无此记录是 9，不是 1')
    assert.match(String(出.stderr ?? ''), /没有这次运行的记录/)
    assert.equal(String(出.stdout ?? ''), '', '查不到就不打半截结果')
  } finally { rmSync(夹.根, { recursive: true, force: true }) }
})

test('查运行：--运行号 指到哪条就捞哪条', () => {
  const 夹 = 造夹具()
  try {
    const 出 = 跑(['--运行号', 夹.运行号, '--json'], { DSH_HOST_ROOT: 夹.配置根, DSH_LOG_DIR: 夹.日志 })
    assert.equal(出.status, 0, '查运行没出错：\n' + String(出.stderr ?? ''))
    assert.equal(JSON.parse(String(出.stdout)).运行号, 夹.运行号)
  } finally { rmSync(夹.根, { recursive: true, force: true }) }
})
