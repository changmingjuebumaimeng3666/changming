// 端到端：一条龙（2027-01-01）
//
// 验的是真程序：一条命令 + 一份配置，跑完整套——
// 清单 → 逐条任务 → 逐条判据 → 结构化输出 → 汇总。
//
// 这一条是「外面项目一条命令就能用」的验收：
//   一、一条龙跑整批，stdout 是结构化 JSON、退出码 0；
//   二、相对路径按配置所在目录解析（换个目录跑也找得着文件）；
//   三、有一条不过就 8；遇错即停就只跑前面那几条；
//   四、配置坏了是 5，不是 0（别装作跑过了）。

import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 造假模型, 长命根 } from './端到端-公共.mjs'

const 工具 = join(长命根, '程序', '工具', '一条龙.mjs')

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

test('端到端：一条命令 + 一份配置，跑完整套（汇总在 stdout）', async () => {
  const 目录 = mkdtempSync(join(tmpdir(), '一条龙-'))
  const 家 = mkdtempSync(join(tmpdir(), '一条龙-家-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '一条龙-钱包-'))
  const 清单 = join(目录, '任务.txt')
  writeFileSync(清单, '# 注释\n第一件\n第二件\n', 'utf8')
  const 判据 = join(目录, '判据.json')
  writeFileSync(判据, JSON.stringify({
    判据: [{ 说明: '这一条该过', 程序: 'node', 参数: ['-e', 'process.exit(0)'] }],
  }), 'utf8')
  const 配置 = join(目录, '配置.json')
  // 相对路径：清单、判据都只写文件名——按配置所在目录解析。
  writeFileSync(配置, JSON.stringify({
    名: '试一条龙',
    清单: '任务.txt',
    判据: '判据.json',
    家,
    钱包,
    输出: '结果.json',
  }), 'utf8')
  const 假 = await 起假模型([{ 正文: '干完了。' }])
  try {
    const 出 = await 跑程序(['--配置', 配置, '--json'], 300000, 假.环境)
    assert.equal(出.超时, false, '跑完了：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 0, '两条都成：\n' + 出.标准错误.slice(-600))
    const 体 = JSON.parse(String(出.标准输出))
    assert.equal(体.版本, 1)
    assert.equal(体.工具, '排队')
    assert.equal(体.总, 2, '清单两条（注释不算）')
    assert.equal(体.成, 2)
    assert.equal(体.败, 0)
    assert.equal(体.任务们[0].任务, '第一件')
    assert.equal(体.任务们[1].任务, '第二件')
    assert.equal(体.任务们[0].退出码, 0)
    // 判据跑了：每条都带着验收结论
    assert.equal(体.任务们[0].验收.过, true, '判据过了')
    assert.equal(体.任务们[0].验收.总, 1)
    // 程序自己不写文件，但要说清怎么留档
    assert.match(String(出.标准错误), /重定向/, '说清怎么留档：\n' + 出.标准错误.slice(-300))
  } finally {
    await 假.关()
  }
})

test('端到端：一条龙里有一条不过 → 退出码 8，明细里那条是 1', async () => {
  const 目录 = mkdtempSync(join(tmpdir(), '一条龙-'))
  const 家 = mkdtempSync(join(tmpdir(), '一条龙-家-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '一条龙-钱包-'))
  const 判据 = join(目录, '判据.json')
  writeFileSync(判据, JSON.stringify({
    判据: [{ 说明: '这一条该过', 程序: 'node', 参数: ['-e', 'process.exit(1)'] }],
  }), 'utf8')
  const 配置 = join(目录, '配置.json')
  writeFileSync(配置, JSON.stringify({
    名: '有失败',
    任务们: [{ 任务: '第一件' }],
    判据: '判据.json',
    家,
    钱包,
  }), 'utf8')
  const 假 = await 起假模型([{ 正文: '干完了。' }])
  try {
    const 出 = await 跑程序(['--配置', 配置, '--json'], 300000, 假.环境)
    assert.equal(出.超时, false, '跑完了：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 8, '有没成的就是 8：\n' + 出.标准错误.slice(-600))
    const 体 = JSON.parse(String(出.标准输出))
    assert.equal(体.成, 0)
    assert.equal(体.败, 1)
    assert.equal(体.任务们[0].退出码, 1, '那条自己没过就是 1')
    assert.equal(体.任务们[0].验收.过, false)
  } finally {
    await 假.关()
  }
})

test('端到端：遇错即停——第一条败了就停，后面不跑', async () => {
  const 目录 = mkdtempSync(join(tmpdir(), '一条龙-'))
  const 家 = mkdtempSync(join(tmpdir(), '一条龙-家-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '一条龙-钱包-'))
  const 配置 = join(目录, '配置.json')
  writeFileSync(配置, JSON.stringify({
    名: '遇错即停',
    任务们: [{ 任务: '坏任务' }, { 任务: '后面的任务' }],
    家,
    钱包,
    遇错即停: true,
  }), 'utf8')
  const 假 = await 起假模型(({ 消息 }) => {
    const 文 = JSON.stringify(消息 ?? '')
    if (文.includes('坏任务')) return { 状态: 500 }
    return { 正文: '干完了。' }
  })
  try {
    const 出 = await 跑程序(['--配置', 配置, '--json'], 300000, 假.环境)
    assert.equal(出.超时, false, '跑完了：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 8, '有没成的就是 8')
    const 体 = JSON.parse(String(出.标准输出))
    assert.equal(体.总, 1, '只跑了第一条就停了')
    assert.equal(体.败, 1)
    assert.equal(体.任务们[0].退出码, 6, '模型没接上是 6')
  } finally {
    await 假.关()
  }
})

test('端到端：配置坏了是 5，不是 0（别装作跑过了）', async () => {
  const 目录 = mkdtempSync(join(tmpdir(), '一条龙-'))
  const 坏 = join(目录, '坏.json')
  writeFileSync(坏, '{ 这不是 JSON', 'utf8')
  const 出 = await 跑程序(['--配置', 坏], 60000, {})
  assert.equal(出.超时, false)
  assert.equal(出.码, 5, '配置自己坏了 = 起不来（5）：\n' + 出.标准错误.slice(-300))
  assert.match(String(出.标准错误), /配置读不了/)
})

test('端到端：配置里没有任务是 5，不空跑一遍装作成功', async () => {
  const 目录 = mkdtempSync(join(tmpdir(), '一条龙-'))
  const 空 = join(目录, '空.json')
  writeFileSync(空, JSON.stringify({ 名: '空的' }), 'utf8')
  const 出 = await 跑程序(['--配置', 空], 60000, {})
  assert.equal(出.超时, false)
  assert.equal(出.码, 5)
  assert.match(String(出.标准错误), /没有任务/)
})
