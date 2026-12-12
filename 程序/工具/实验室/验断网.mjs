// 验断网（2026-12-10）
// 起一次零能力容器，在里面试联网：通了就是容器没断网，断了才对。
// 2026-12-12：路径改成从自己位置推，别写死盘符。
import { 任务箱 } from '../../插件/任务箱.js'
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const 结果路 = join(dirname(fileURLToPath(import.meta.url)), '验断网结果.txt')
const 结果 = []
const 箱 = new 任务箱({ log: (m) => 结果.push('[log] ' + m) })
const 起 = await 箱.启动()
结果.push('container-start: ' + 起)
if (起) {
  try {
    const 果 = await 箱.跑('export default async () => { try { const r = await fetch("https://example.com", { signal: AbortSignal.timeout(6000) }); return "ONLINE status=" + r.status } catch (e) { return "OFFLINE (" + (e.cause?.code || e.code || e.name) + ")" } }', null, 15000)
    结果.push('network-test: ' + 果)
  } catch (e) { 结果.push('network-test-ERROR: ' + e.message) }
  箱.停()
}
writeFileSync(结果路, 结果.join('\n'), 'utf8')
process.exit(0)
