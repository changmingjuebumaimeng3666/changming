// 端到端：验收判据（2027-01-01）
//
// 验的是真程序：跑一轮.mjs --家 起一个隔离实例跑一轮，跑完按判据跑命令，
// 判据不过 → 退出码 1。
//
// 这一条是「退出码 1 终于有主人」的验收：
//   一、一轮成了但判据不过 → 退出码 1（不是 0）；
//   二、判据过了 → 退出码 0；
//   三、目标档自动带家根的 判据.json；
//   四、判据文件读不了 → 5（配置坏，起不来），不装作没判据。

import test from 'node:test'
import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { 造假模型, 长命根 } from './端到端-公共.mjs'

async function 起假模型(剧本) {
  const 假 = 造假模型(剧本)
  await new Promise((做) => 假.server.listen(0, '127.0.0.1', 做))
  const 端口 = 假.server.address().port
  return {
    环境: { DEEPSEEK_BASE_URL: `http://127.0.0.1:${端口}/v1`, DEEPSEEK_API_KEY: 'test-key-not-real' },
    关: async () => { await new Promise((做) => 假.server.close(() => 做())) },
  }
}

function 跑程序(参数, 死线毫秒 = 180000, 额外环境 = {}) {
  return new Promise((决) => {
    const 子 = spawn(process.execPath, [join(长命根, '程序', '工具', '跑一轮.mjs'), ...参数], {
      encoding: 'utf8',
      env: { ...process.env, ...额外环境 },
    })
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

function 写判据(目录, 表, 名 = '判据.json') {
  const 路 = join(目录, 名)
  writeFileSync(路, JSON.stringify(表), 'utf8')
  return 路
}

test('端到端：一轮成了但判据不过 → 退出码 1（不是 0）', async () => {
  const 家 = mkdtempSync(join(tmpdir(), '验收-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '验收-钱包-'))
  const 判据 = 写判据(家, { 判据: [{ 说明: '这一条该过', 程序: 'node', 参数: ['-e', 'process.exit(1)'] }] })
  const 假 = await 起假模型([{ 正文: '干完了。' }])
  try {
    const 出 = await 跑程序(['--任务', '说句话', '--家', 家, '--钱包', 钱包, '--验收', 判据], 180000, 假.环境)
    assert.equal(出.超时, false, '跑完了：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 1, '判据不过 → 退出码 1：\n' + 出.标准错误.slice(-600))
    assert.match(String(出.标准输出), /验收不过/, 'stdout 说清没过：\n' + 出.标准输出.slice(0, 300))
    assert.match(String(出.标准错误), /这一条该过/, 'stderr 说清是哪一条不过')
  } finally {
    await 假.关()
  }
})

test('端到端：判据过了 → 退出码 0', async () => {
  const 家 = mkdtempSync(join(tmpdir(), '验收-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '验收-钱包-'))
  const 判据 = 写判据(家, { 判据: [{ 说明: '这一条该过', 程序: 'node', 参数: ['-e', 'process.exit(0)'] }] })
  const 假 = await 起假模型([{ 正文: '干完了。' }])
  try {
    const 出 = await 跑程序(['--任务', '说句话', '--家', 家, '--钱包', 钱包, '--验收', 判据], 180000, 假.环境)
    assert.equal(出.超时, false, '跑完了：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 0, '判据过了 → 还是 0：\n' + 出.标准错误.slice(-600))
    assert.match(String(出.标准输出), /验收：1\/1 条全过/, 'stdout 报出验收结论')
  } finally {
    await 假.关()
  }
})

test('端到端：目标档自动带家根的 判据.json（命令行不用传）', async () => {
  const 家 = mkdtempSync(join(tmpdir(), '验收-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '验收-钱包-'))
  // 家根就是 --家 指的那个目录：判据放那儿，目标档自己带上它。
  写判据(家, { 判据: [{ 说明: '家根那条', 程序: 'node', 参数: ['-e', 'process.exit(1)'] }] })
  const 假 = await 起假模型([{ 正文: '干完了。' }])
  try {
    const 出 = await 跑程序(['--任务', '说句话', '--档', '目标', '--家', 家, '--钱包', 钱包], 180000, 假.环境)
    assert.equal(出.超时, false, '跑完了：\n' + 出.标准错误.slice(-600))
    assert.match(String(出.标准错误), /判据：.*家根的 判据\.json/, '家根那份被自动带上了：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 1, '带上的判据不过 → 退出码 1')
  } finally {
    await 假.关()
  }
})

test('端到端：判据文件读不了 → 5（配置坏），不装作没判据', async () => {
  const 家 = mkdtempSync(join(tmpdir(), '验收-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '验收-钱包-'))
  const 假 = await 起假模型([{ 正文: '干完了。' }])
  try {
    const 出 = await 跑程序(['--任务', '说句话', '--家', 家, '--钱包', 钱包, '--验收', join(家, '没有这个.json')], 180000, 假.环境)
    assert.equal(出.超时, false, '跑完了：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 5, '判据读不了 → 起不来（5）：\n' + 出.标准错误.slice(-600))
    assert.match(String(出.标准错误), /判据读不了/)
  } finally {
    await 假.关()
  }
})

test('端到端：判据跑命令超时 → 算不过（不是判不了）', async () => {
  const 家 = mkdtempSync(join(tmpdir(), '验收-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '验收-钱包-'))
  const 判据 = 写判据(家, {
    判据: [{ 说明: '卡住那条', 程序: 'node', 参数: ['-e', 'setTimeout(() => {}, 60000)'], 超时秒: 1 }],
  })
  const 假 = await 起假模型([{ 正文: '干完了。' }])
  try {
    const 出 = await 跑程序(['--任务', '说句话', '--家', 家, '--钱包', 钱包, '--验收', 判据], 180000, 假.环境)
    assert.equal(出.超时, false, '跑完了：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 1, '超时算不过 → 退出码 1')
    assert.match(String(出.标准错误), /超时/)
  } finally {
    await 假.关()
  }
})

test('端到端：没给判据，就是没判据（退出码照旧，不多问也不多花）', async () => {
  const 家 = mkdtempSync(join(tmpdir(), '验收-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '验收-钱包-'))
  const 假 = await 起假模型([{ 正文: '干完了。' }])
  try {
    const 出 = await 跑程序(['--任务', '说句话', '--家', 家, '--钱包', 钱包], 180000, 假.环境)
    assert.equal(出.超时, false, '跑完了：\n' + 出.标准错误.slice(-600))
    assert.equal(出.码, 0, '没有判据就没有验收这一说')
    assert.doesNotMatch(String(出.标准错误), /判据/, '没判据就不提判据')
  } finally {
    await 假.关()
  }
})
