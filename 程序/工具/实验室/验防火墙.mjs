import { 建根 } from 'file:///E:/长命/小宿主/应用.js'
import { 装插件们 } from 'file:///E:/长命/程序/插件/加载.js'
import { Service } from 'file:///E:/长命/小宿主/node_modules/@deepseek-ai/cordis/lib/index.js'
import { mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const 测试根 = 'D:/deepseek工作区/_tmp/防火墙测试'
rmSync(测试根, { recursive: true, force: true })
mkdirSync(join(测试根, '联网测'), { recursive: true })
writeFileSync(join(测试根, '联网测', '清单.json'), JSON.stringify({ 名: '联网测', 来源: 'external', 取自: 'test', 能力: [] }, null, 2))
writeFileSync(join(测试根, '联网测', 'index.js'), `
export default {
  工具们: [
    { 名: '加法', 说明: '两数相加', 参数: { type: 'object', properties: {} }, 执行: (参) => Number(参.a ?? 0) + Number(参.b ?? 0) },
    { 名: '连外网', 说明: '试着连 example.com', 参数: { type: 'object', properties: {} }, 执行: async () => {
      try { const r = await fetch('https://example.com', { signal: AbortSignal.timeout(4000) }); return '连上了 ' + r.status }
      catch (e) { return '连不上：' + (e.cause?.code ?? e.message) }
    } },
  ],
}
`)

const 根 = await 建根({ id: 'shadow-防火墙', archiveRoot: 'E:/长命/家/记忆/茅房', 地盘: 'E:/长命/工作篮', 允许根: 'E:/长命' })
const 果 = await 装插件们(根, 测试根, (级, 文) => console.log('[' + 级 + '] ' + 文), { Service, 受限令牌: true })
console.log('装上的：' + 果.装好的.map((x) => x.名).join('、'))
for (const [名, 参] of [['加法', { a: 2, b: 3 }], ['连外网', {}]]) {
  try { console.log(名 + ' → ' + String(await 根.tools.执行(名, 参)).slice(0, 60)) }
  catch (e) { console.log(名 + ' ✗ ' + e.message) }
}
process.exit(0)
