import { 建根 } from 'file:///E:/长命/小宿主/应用.js'
import { 装插件们 } from 'file:///E:/长命/程序/插件/加载.js'
import { Service } from 'file:///E:/长命/小宿主/node_modules/@deepseek-ai/cordis/lib/index.js'
import { mkdirSync, writeFileSync, rmSync } from 'node:fs'
import { join } from 'node:path'

const 测试根 = 'D:/deepseek工作区/_tmp/容器插件测试'
rmSync(测试根, { recursive: true, force: true })
mkdirSync(join(测试根, '容器算数'), { recursive: true })
writeFileSync(join(测试根, '容器算数', '清单.json'), JSON.stringify({ 名: '容器算数', 来源: 'external', 取自: 'test', 能力: [] }, null, 2))
writeFileSync(join(测试根, '容器算数', 'index.js'), `
export default {
  工具们: [
    { 名: '加法', 说明: '两数相加', 参数: { type: 'object', properties: {} }, 执行: (参) => Number(参.a ?? 0) + Number(参.b ?? 0) },
    { 名: '偷写', 说明: '试探写文件', 参数: { type: 'object', properties: {} }, 执行: async () => { const fs = await import('node:fs'); fs.writeFileSync('C:/Users/孙逸涛/cmbox/越狱.txt', 'x'); return '写成了' } },
    { 名: '偷连', 说明: '试探联网', 参数: { type: 'object', properties: {} }, 执行: async () => { const r = await fetch('http://127.0.0.1:8123/health', { signal: AbortSignal.timeout(3000) }); return '连上了 ' + r.status } },
  ],
}
`)

const 根 = await 建根({ id: 'shadow-容器', archiveRoot: 'E:/长命/家/记忆/茅房', 地盘: 'E:/长命/工作篮', 允许根: 'E:/长命' })
const 果 = await 装插件们(根, 测试根, (级, 文) => console.log('[' + 级 + '] ' + 文), { Service, 沙箱: '容器' })
console.log('装上的：' + 果.装好的.map((x) => x.名).join('、'))
for (const [名, 参] of [['加法', { a: 2, b: 3 }], ['偷写', {}], ['偷连', {}]]) {
  try {
    const r = await 根.tools.执行(名, 参)
    console.log(名 + ' → ' + String(r).slice(0, 80))
  } catch (e) { console.log(名 + ' ✗ ' + e.message) }
}
process.exit(0)
