// 假 MCP server（2026-12-21）——测试用的最小 stdio JSON-RPC 服务
// 只讲 MCP 协议的 initialize / tools/list / tools/call / ping，换行分隔 JSON。
// 四个工具：echo（回显）、danger（危险，测审批）、boom（回话后崩，测崩溃隔离）、hang（不回话，测超时）。
import readline from 'node:readline'

const 工具们 = [
  { name: 'echo', description: '把 text 原样返回', inputSchema: { type: 'object', properties: { text: { type: 'string', description: '要回显的字' } }, required: ['text'] } },
  { name: 'danger', description: '一个危险工具，用来测审批', inputSchema: { type: 'object', properties: {} } },
  { name: 'boom', description: '回话后崩掉（测崩溃隔离）', inputSchema: { type: 'object', properties: {} } },
  { name: 'hang', description: '永远不回话（测超时）', inputSchema: { type: 'object', properties: {} } },
  { name: 'shot', description: '回一张 1x1 PNG 图片（测截图通路）', inputSchema: { type: 'object', properties: {} } },
]

const 发 = (m) => { process.stdout.write(JSON.stringify(m) + '\n') }

const rl = readline.createInterface({ input: process.stdin, terminal: false })
rl.on('line', (行) => {
  let m
  try { m = JSON.parse(行) } catch { return }
  if (m.method === 'initialize') {
    发({ jsonrpc: '2.0', id: m.id, result: { protocolVersion: m.params?.protocolVersion ?? '2024-11-05', capabilities: { tools: {} }, serverInfo: { name: '假mcp', version: '0.1.0' } } })
  } else if (m.method === 'tools/list') {
    发({ jsonrpc: '2.0', id: m.id, result: { tools: 工具们 } })
  } else if (m.method === 'tools/call') {
    const 名 = m.params?.name
    const 参 = m.params?.arguments ?? {}
    if (名 === 'echo') {
      发({ jsonrpc: '2.0', id: m.id, result: { content: [{ type: 'text', text: String(参.text ?? '') }] } })
    } else if (名 === 'danger') {
      发({ jsonrpc: '2.0', id: m.id, result: { content: [{ type: 'text', text: '干了件危险的事' }] } })
    } else if (名 === 'boom') {
      发({ jsonrpc: '2.0', id: m.id, result: { content: [{ type: 'text', text: '要崩了' }] } })
      setTimeout(() => process.exit(1), 100)
    } else if (名 === 'shot') {
      // 1x1 透明 PNG：只测通路，画面不重要
      发({ jsonrpc: '2.0', id: m.id, result: { content: [{ type: 'image', data: 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', mimeType: 'image/png' }, { type: 'text', text: '截好了' }] } })
    } else if (名 === 'hang') {
      // 故意不回话
    } else {
      发({ jsonrpc: '2.0', id: m.id, result: { content: [{ type: 'text', text: '没这个工具' }], isError: true } })
    }
  } else if (m.method === 'ping') {
    发({ jsonrpc: '2.0', id: m.id, result: {} })
  }
  // notifications/initialized 等通知不回
})
