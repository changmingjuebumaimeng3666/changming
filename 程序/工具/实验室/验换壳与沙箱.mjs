import { 静默 } from '../../核心/日志.js'
const 交代 = [
  '请用 run_command 跑这一条，然后原样回报结果，不要分析：',
  '$PSVersionTable.PSVersion.ToString()',
  '',
  '然后另起一次，用 run_sandbox 工具算 2+3（代码可以是一行导出函数），把拿到的产物原样回报。',
].join('\n')

const r = await fetch('http://127.0.0.1:8123/chat', {
  method: 'POST',
  headers: { 'content-type': 'application/json' },
  body: JSON.stringify({ messages: [{ role: 'user', content: 交代 }] }),
})
let 文 = ''
const 读 = r.body.getReader()
const 解 = new TextDecoder()
while (true) {
  const { done, value } = await 读.read()
  if (done) break
  for (const 段 of 解.decode(value, { stream: true }).split('\n\n')) {
    const 行 = 段.replace(/^data:/, '').trim()
    if (行 === '' || 行 === '[DONE]') continue
    try { const o = JSON.parse(行); if (o.kind === 'text') 文 += o.delta } catch (e) { 静默(e, '验换壳与沙箱') }
  }
}
console.log(文.slice(0, 800))
