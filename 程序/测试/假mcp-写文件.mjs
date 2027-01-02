// 假 MCP server（写文件版）——给「文件只读」档的回归测试用。
// 跟 假mcp-server.mjs 一样只讲最小 stdio JSON-RPC，多一个「写文件」工具：
// 写成功了说成功，写不动就把错误原样报回来（EPERM 之类）。
import readline from 'node:readline'
import fs from 'node:fs'

const 工具们 = [
  { name: 'echo', description: '回显', inputSchema: { type: 'object', properties: { text: { type: 'string' } }, required: ['text'] } },
  { name: '写文件', description: '写一个文件（测沙箱挡不挡得住）', inputSchema: { type: 'object', properties: { path: { type: 'string' }, content: { type: 'string' } }, required: ['path'] } },
  { name: '报临时区', description: '报一下自己看到的 TEMP', inputSchema: { type: 'object', properties: {} } },
]

const 发 = (m) => { process.stdout.write(JSON.stringify(m) + '\n') }

const rl = readline.createInterface({ input: process.stdin, terminal: false })
rl.on('line', (行) => {
  let m
  try { m = JSON.parse(行) } catch { return }
  if (m.method === 'initialize') {
    发({ jsonrpc: '2.0', id: m.id, result: { protocolVersion: m.params?.protocolVersion ?? '2024-11-05', capabilities: { tools: {} }, serverInfo: { name: '假mcp写', version: '0.1.0' } } })
  } else if (m.method === 'tools/list') {
    发({ jsonrpc: '2.0', id: m.id, result: { tools: 工具们 } })
  } else if (m.method === 'tools/call') {
    const 名 = m.params?.name
    const 参 = m.params?.arguments ?? {}
    if (名 === 'echo') {
      发({ jsonrpc: '2.0', id: m.id, result: { content: [{ type: 'text', text: String(参.text ?? '') }] } })
    } else if (名 === '报临时区') {
      发({ jsonrpc: '2.0', id: m.id, result: { content: [{ type: 'text', text: String(process.env.TEMP ?? '') }] } })
    } else if (名 === '写文件') {
      try {
        fs.writeFileSync(String(参.path ?? ''), String(参.content ?? 'x'))
        发({ jsonrpc: '2.0', id: m.id, result: { content: [{ type: 'text', text: '写成功了' }] } })
      } catch (e) {
        发({ jsonrpc: '2.0', id: m.id, result: { content: [{ type: 'text', text: '写不动：' + String(e?.code ?? e?.message ?? e) }] } })
      }
    } else {
      发({ jsonrpc: '2.0', id: m.id, result: { content: [{ type: 'text', text: '没这个工具' }], isError: true } })
    }
  }
})