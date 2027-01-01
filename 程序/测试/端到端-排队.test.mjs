// 端到端：排队（2027-01-01）
//
// 验的是真程序：排队.mjs 一次跑三条任务——两条成，一条模型接不上（内部错）。
// 退出码 8（批量有失败），每条任务自己的码在明细里；三条任务三个会话，互不相见。
//
// 假模型跑在本测试进程里：按消息内容决定答什么，不靠调用序号。

import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readdirSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 造假模型, 长命根 } from './端到端-公共.mjs'

const 工具 = join(长命根, '程序', '工具', '排队.mjs')

async function 起假模型(剧本) {
  const 假 = 造假模型(剧本)
  await new Promise((做) => 假.server.listen(0, '127.0.0.1', 做))
  const 端口 = 假.server.address().port
  return {
    环境: { DEEPSEEK_BASE_URL: `http://127.0.0.1:${端口}/v1`, DEEPSEEK_API_KEY: 'test-key-not-real' },
    关: async () => { await new Promise((做) => 假.server.close(() => 做())) },
  }
}

function 跑程序(参数, 死线毫秒 = 300000, 额外环境 = {}) {
  return new Promise((决) => {
    const 子 = spawn(process.execPath, [工具, ...参数], { encoding: 'utf8', env: { ...process.env, ...额外环境 } })
    let 标准输出 = ''
    let 标准错误 = ''
    子.stdout.on('data', (块) => { 标准输出 += String(块) })
    子.stderr.on('data', (块) => { 标准错误 += String(块) })
    const 钟 = setTimeout(() => {
      try { 子.kill('SIGKILL') } catch { /* 已经退了 */ }
      决({ 码: null, 标准输出, 标准错误, 超时: true })
    }, 死线毫秒)
    子.on('close', (码) => { clearTimeout(钟); 决({ 码, 标准输出, 标准错误, 超时: false }) })
  })
}

test('端到端：排队跑三条任务，两成一败，退出码 8，明细逐条', async () => {
  const 家 = mkdtempSync(join(tmpdir(), '排队-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '排队-钱包-'))
  const 假 = await 起假模型(({ 消息 }) => {
    const 文 = JSON.stringify(消息 ?? '')
    if (文.includes('坏任务')) return { 状态: 500 }
    return { 正文: '干完了。' }
  })
  try {
    const 出 = await 跑程序([
      '--任务', '第一件', '--任务', '坏任务', '--任务', '第三件',
      '--家', 家, '--钱包', 钱包, '--json',
    ], 300000, 假.环境)
    assert.equal(出.超时, false, '跑完了：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 8, '批量有失败就是 8（每条自己的码在明细里）：\n' + 出.标准错误.slice(-600))
    const 体 = JSON.parse(String(出.标准输出))
    assert.equal(体.总, 3, '跑了三条')
    assert.equal(体.成, 2, '成了两条')
    assert.equal(体.败, 1, '败了一条')
    assert.equal(体.任务们[0].退出码, 0, '第一条成了')
    assert.equal(体.任务们[0].状态, '完成', '第一条是完成')
    assert.equal(体.任务们[1].退出码, 6, '模型没接上是内部错 6，不是 0')
    assert.equal(体.任务们[1].状态, '内部错', '状态是内部错')
    assert.equal(体.任务们[2].退出码, 0, '第三条成了')
    // 三条任务三个会话：上下文互不相见
    const 会话号们 = new Set(体.任务们.map((t) => String(t.会话号)))
    assert.equal(会话号们.size, 3, '三条任务三个会话：' + [...会话号们].join('、'))
    // 三条任务三个运行号：撞名就会把记录盖掉（CI 上真撞过）
    const 运行号们 = new Set(体.任务们.map((t) => String(t.运行号)))
    assert.equal(运行号们.size, 3, '三条任务三个运行号：' + [...运行号们].join('、'))
    // 每条一份运行记录
    const 记目录 = join(家, '自留地', '日志', '运行')
    assert.ok(existsSync(记目录), '运行记录目录在')
    const 记们 = readdirSync(记目录).filter((n) => n.endsWith('.json'))
    assert.equal(记们.length, 3, '三条任务三份运行记录')
  } finally {
    await 假.关()
  }
})

test('端到端：排队的清单可以走文件，条目照样逐条判决', async () => {
  const 家 = mkdtempSync(join(tmpdir(), '排队-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '排队-钱包-'))
  const 清单 = join(家, '清单.txt')
  writeFileSync(清单, '# 这是注释\n第一件\n\n第二件\n', 'utf8')
  const 假 = await 起假模型([{ 正文: '干完了。' }])
  try {
    const 出 = await 跑程序(['--清单', 清单, '--家', 家, '--钱包', 钱包, '--json'], 300000, 假.环境)
    assert.equal(出.超时, false, '跑完了：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 0, '两条都成，退出码 0')
    const 体 = JSON.parse(String(出.标准输出))
    assert.equal(体.总, 2, '注释和空行不算任务')
    assert.equal(体.成, 2, '两条都成')
    assert.equal(体.任务们[0].任务, '第一件', '第一条是「第一件」')
    assert.equal(体.任务们[1].任务, '第二件', '第二条是「第二件」')
  } finally {
    await 假.关()
  }
})

test('端到端：排队带判据——每条自己不过就是自己不过（1），批量还是 8', async () => {
  const 家 = mkdtempSync(join(tmpdir(), '排队-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '排队-钱包-'))
  const 判据 = join(家, '判据.json')
  writeFileSync(判据, JSON.stringify({
    判据: [{ 说明: '这一条该过', 程序: 'node', 参数: ['-e', 'process.exit(1)'] }],
  }), 'utf8')
  const 假 = await 起假模型([{ 正文: '干完了。' }])
  try {
    const 出 = await 跑程序([
      '--任务', '第一件', '--任务', '第二件',
      '--家', 家, '--钱包', 钱包, '--验收', 判据, '--json',
    ], 300000, 假.环境)
    assert.equal(出.超时, false, '跑完了：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 8, '批量有失败就是 8：\n' + 出.标准错误.slice(-600))
    const 体 = JSON.parse(String(出.标准输出))
    assert.equal(体.总, 2, '跑了两条')
    assert.equal(体.成, 0, '两条都没过')
    assert.equal(体.败, 2, '败了两条')
    assert.equal(体.任务们[0].退出码, 1, '第一条验收不过 → 退出码 1')
    assert.equal(体.任务们[0].验收.过, false, '第一条判据没过')
    assert.equal(体.任务们[1].退出码, 1, '第二条也是 1')
  } finally {
    await 假.关()
  }
})
