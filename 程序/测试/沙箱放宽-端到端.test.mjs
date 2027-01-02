// 端到端：命令沙箱的放宽（2027-01-02）
//
// 验的是真事：一个真跑起来的隔离实例，模型跑命令时提到一个外部路径。
//   · 那个路径在允许根内（守门不会弹卡）→ 这一趟必须照套沙箱（审计里 放宽=false）。
//   · 那个路径在允许根外（守门弹卡）→ 用户点头之后才允许放宽（审计里 放宽=true）。
// 假模型跑在本测试进程里，不联网、不花钱。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 造假模型, 读到审批卡, 收流 } from './端到端-公共.mjs'
import { 起临时实例 } from '../工具/临时实例.mjs'

async function 起假模型(剧本) {
  const 假 = 造假模型(剧本)
  await new Promise((做) => 假.server.listen(0, '127.0.0.1', 做))
  const 端口 = 假.server.address().port
  return {
    环境: { DEEPSEEK_BASE_URL: `http://127.0.0.1:${端口}/v1`, DEEPSEEK_API_KEY: 'test-key-not-real' },
    关: async () => { await new Promise((做) => 假.server.close(() => 做())) },
  }
}

/** 把一轮的流读完（不等审批卡——有的轮次本来就不该有卡）。 */
async function 收完(答, 毫秒 = 30000) {
  const 读 = 答.body.getReader()
  const 解 = new TextDecoder()
  let 文 = ''
  const 死线 = Date.now() + 毫秒
  while (Date.now() < 死线) {
    const { done, value } = await Promise.race([
      读.read(),
      new Promise((解2) => setTimeout(() => 解2({ done: true }), Math.max(500, 死线 - Date.now()))),
    ])
    if (done) break
    文 += 解.decode(value, { stream: true })
  }
  return 文
}

function 末条审计(家) {
  const 路 = join(家, 'logs', '沙箱审计.jsonl')
  if (!existsSync(路)) return null
  const 行 = readFileSync(路, 'utf8').trim().split('\n').filter((x) => x !== '')
  if (行.length === 0) return null
  return JSON.parse(行[行.length - 1])
}

test('端到端：命令提到允许根内的外部路径，没人批 → 照套沙箱（不放宽）', async () => {
  const 家 = mkdtempSync(join(tmpdir(), '放宽-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '放宽-钱包-'))
  mkdirSync(join(家, '记忆'), { recursive: true })
  mkdirSync(join(家, '工作篮'), { recursive: true })
  // 在允许根（= 家）之内、地盘（= 家\工作篮）之外——守门不会为它弹卡
  const 目标 = join(家, '记忆', 'x.txt')
  const 假 = await 起假模型([
    { 工具: [{ 名: 'run_command', 参数: JSON.stringify({ command: `node -e "console.log('ok')" ${目标}` }) }] },
    { 正文: '跑完了。' },
  ])
  let 临时 = null
  try {
    临时 = await 起临时实例({ 家目录: 家, 钱包根: 钱包, 档位: '工作区', 环境: 假.环境 })
    const 答 = await fetch('http://127.0.0.1:' + 临时.端口 + '/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: '跑一下' }] }),
    })
    const 全 = await 收完(答)
    assert.ok(!全.includes('"kind":"approval"'), '这条命令不该弹审批卡：路径在允许根内')
    const 审 = 末条审计(家)
    assert.ok(审 !== null, '审计里要有这一趟：' + 全.slice(-400))
    assert.equal(审.放宽, false, '没人批过就不许放宽：' + JSON.stringify(审))
  } finally {
    if (临时 !== null) await 临时.关()
    await 假.关()
  }
})

test('端到端：命令提到允许根外的路径，用户点头 → 才允许放宽', async () => {
  const 家 = mkdtempSync(join(tmpdir(), '放宽2-'))
  const 钱包 = mkdtempSync(join(tmpdir(), '放宽2-钱包-'))
  mkdirSync(join(家, '记忆'), { recursive: true })
  mkdirSync(join(家, '工作篮'), { recursive: true })
  const 外 = join(tmpdir(), '放宽2-外部', 'y.txt')
  const 假 = await 起假模型([
    { 工具: [{ 名: 'run_command', 参数: JSON.stringify({ command: `node -e "console.log('ok')" ${外}` }) }] },
    { 正文: '跑完了。' },
  ])
  let 临时 = null
  try {
    临时 = await 起临时实例({ 家目录: 家, 钱包根: 钱包, 档位: '工作区', 环境: 假.环境 })
    const 答 = await fetch('http://127.0.0.1:' + 临时.端口 + '/chat', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ messages: [{ role: 'user', content: '跑一下' }] }),
    })
    const 卡 = await 读到审批卡(答)
    assert.ok(String(卡.文本).includes('不套沙箱'), '审批卡里要写明这一趟不套沙箱：' + 卡.文本.slice(0, 600))
    await fetch('http://127.0.0.1:' + 临时.端口 + '/approve', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ id: 卡.id, 允许: true }),
    })
    await 收流(卡)
    const 审 = 末条审计(家)
    assert.ok(审 !== null, '审计里要有这一趟')
    assert.equal(审.放宽, true, '批过了就允许放宽：' + JSON.stringify(审))
  } finally {
    if (临时 !== null) await 临时.关()
    await 假.关()
  }
})