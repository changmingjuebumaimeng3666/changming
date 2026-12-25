// 末次提示（2026-12-25）：只有主对话的调用才许改「末次提示」。
//
// 病根：模型调用.js 里每次调模型都写 用量.末次提示 = prompt_tokens。
// 干活档的 critic / 提炼验收标准 走 判模型 —— 它也是 调模型，prompt 只有 520 个 token，
// 一把把 末次提示（上下文水位真数，本来 54 万）顶成 520；系数跟着变 0.001 →
// 压一轮永远「没到线」→ 再也不压了。
// 现在 调模型/调模型稳 多一个可选 选项；只有 选项.记末次 === true 的（主对话 / 心跳那轮）
// 才许写 末次提示。判模型、critic、写摘要都不带这个开关。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 造模型调用 } from '../核心/模型调用.js'
import { 造兼容适配器 } from '../插件/适配/兼容.js'

function 假回应(提示数) {
  const 块 = 'data: ' + JSON.stringify({
    choices: [{ delta: { content: '好' } }],
    usage: { prompt_tokens: 提示数, completion_tokens: 5, prompt_cache_hit_tokens: 0 },
  }) + '\n\ndata: [DONE]\n\n'
  return new Response(块, { status: 200, headers: { 'content-type': 'text/event-stream' } })
}

function 造(用量) {
  const 适配 = 造兼容适配器({ 名: 'deepseek', 思考方式: 'deepseek', 思考字段: 'reasoning_content' })
  return 造模型调用({
    读配置: () => ({ model: 'deepseek-flash', 地址: 'http://127.0.0.1:1/v1', 钥匙: 'k', 思考: false }),
    取根: () => ({ 适配器: { 取: () => 适配 } }),
    用量,
  })
}

function 新用量(末次 = 0) {
  return { 提示: 0, 完成: 0, 命中: 0, 未中: 0, 调用: 0, 末次提示: 末次, 末次命中: 0 }
}

test('判模型（小调用）不许改 末次提示——水位真数不能被 520 顶掉', async () => {
  const 原来 = globalThis.fetch
  globalThis.fetch = async () => 假回应(520)
  try {
    const 用量 = 新用量(540407)
    const { 判模型 } = 造(用量)
    await 判模型('你是验收员，只回 PASS 或 FAIL', '审一下', 100)
    assert.equal(用量.末次提示, 540407, '判模型那 520 个 token 不该顶掉 54 万的水位真数')
    assert.equal(用量.调用, 1, '用量还是要记的（花钱得算）')
  } finally {
    globalThis.fetch = 原来
  }
})

test('主对话的调用（带 记末次）会写 末次提示', async () => {
  const 原来 = globalThis.fetch
  globalThis.fetch = async () => 假回应(550123)
  try {
    const 用量 = 新用量(0)
    const { 调模型 } = 造(用量)
    await 调模型([{ role: 'user', content: '在吗' }], null, 100, () => {}, null, { 记末次: true })
    assert.equal(用量.末次提示, 550123, '主对话的 真数 要写进去')
  } finally {
    globalThis.fetch = 原来
  }
})

test('不带 记末次 的调用（调模型静 / 子代理那条）也不改 末次提示', async () => {
  const 原来 = globalThis.fetch
  globalThis.fetch = async () => 假回应(888)
  try {
    const 用量 = 新用量(540407)
    const { 调模型稳 } = 造(用量)
    await 调模型稳([{ role: 'user', content: 'hi' }], null, 100, () => {}, null)
    assert.equal(用量.末次提示, 540407, '没带开关的调用不该动 末次提示')
  } finally {
    globalThis.fetch = 原来
  }
})
