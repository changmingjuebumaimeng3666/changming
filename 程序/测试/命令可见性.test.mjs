// 命令可见性与可掐断（2026-12-22）
//
// 用户的两条痛点：跑命令时界面是个黑盒（不知道在干什么、走到哪一步、为什么慢）；
// 按停止停不下来（得等命令自己跑完，最长十分钟）。
// 这两条一起测：进度要能推到流里，停止要能立刻掐断命令。
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

// 从测试文件自身位置推仓库根——不写死 E:/长命，换盘 / CI 都能跑
const 程序根 = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..')

/** Windows 上动态 import 要 file:// URL，直接给盘符路径会 ERR_UNSUPPORTED_ESM_URL_SCHEME。 */
const 导 = async (相对) => import(pathToFileURL(join(程序根, 相对)).href)

test('工具服务把「该停」和「进度」交给工具执行体', async () => {
  const { ToolService } = await 导('程序/核心/工具服务.js')
  const 服务 = new ToolService()
  let 收到 = null
  服务.注册(
    { name: '假工具', description: 'x', parameters: { type: 'object', properties: {} } },
    async (参数, 上下文) => { 收到 = 上下文; return '好了' },
    { 用法: '', 超时: 5000 },
  )
  const 该停 = () => true
  const 进度 = () => {}
  const 出 = await 服务.执行('假工具', {}, { 该停, 进度 })
  assert.equal(出, '好了')
  assert.equal(收到.该停, 该停, '该停得传到工具里')
  assert.equal(收到.进度, 进度, '进度得传到工具里')
})

test('工具执行期间能把进度推到流里', async () => {
  const { ToolService } = await 导('程序/核心/工具服务.js')
  const 服务 = new ToolService()
  const 事件们 = []
  服务.注册(
    { name: '假命令', description: 'x', parameters: { type: 'object', properties: {} } },
    async (参数, 上下文) => {
      上下文.进度({ kind: 'tool进度', 名: '假命令', 参: 'sleep 1', 秒: 3, 状态: '跑着', 出: '半截' })
      return '完了'
    },
    { 用法: '', 超时: 5000 },
  )
  await 服务.执行('假命令', {}, { 进度: (e) => 事件们.push(e) })
  assert.equal(事件们.length, 1, '进度事件推出去了')
  assert.equal(事件们[0].kind, 'tool进度')
  assert.equal(事件们[0].秒, 3)
})

test('停止信号能掐断正在跑的命令（不用等它跑完）', async () => {
  const { ToolService } = await 导('程序/核心/工具服务.js')
  const 服务 = new ToolService()
  // 第一次问的时候还��跑；第二次问就说停了——模拟用户过了一会儿才按停止
  let 问了几次 = 0
  const 该停 = () => { 问了几次 += 1; return 问了几次 > 2 }
  服务.注册(
    { name: '长命令', description: 'x', parameters: { type: 'object', properties: {} } },
    async (参数, 上下文) => {
      // 模拟真的在轮询：每 50ms 看一次停止信号
      for (let i = 0; i < 400; i += 1) {
        if (上下文.该停() === true) return '（被叫停，杀掉了）'
        await new Promise((r) => setTimeout(r, 50))
      }
      return '（跑完了）'
    },
    { 用法: '', 超时: 30000 },
  )
  const 起 = Date.now()
  const 出 = await 服务.执行('长命令', {}, { 该停 })
  const 用时 = Date.now() - 起
  assert.ok(String(出).includes('被叫停'), '命令被掐断了：' + String(出))
  assert.ok(用时 < 5000, '不该等命令跑完，实际用了 ' + 用时 + ' 毫秒')
})

test('后台任务杀进程树（Windows 上 kill 只杀壳）', () => {
  const 文 = readFileSync(join(程序根, '程序', '插件', '后台任务', '后台任务.js'), 'utf8')
  assert.ok(文.includes('taskkill'), '要杀整棵树，不只是壳')
  assert.ok(文.includes("'/T'"), 'taskkill 要带 /T（树）')
  assert.ok(文.includes("'/F'"), 'taskkill 要带 /F（强杀）')
  const 停段 = 文.slice(文.indexOf('export function 停(编号)'))
  assert.ok(停段.includes('杀树'), '停任务要杀进程树')
})

test('run_command 认得停止信号，认得进度通道', () => {
  const 文 = readFileSync(join(程序根, '程序', '核心', '工具定义', '工具-命令.js'), 'utf8')
  assert.ok(文.includes('上下文?.该停'), 'run_command 要看停止信号')
  assert.ok(文.includes('上下文?.进度'), 'run_command 要有进度通道')
  assert.ok(文.includes("kind: 'tool进度'"), '进度事件要从这儿发出去')
  assert.ok(文.includes('后台.停?.(编号)'), '被叫停时要真的杀命令')
})

test('前端接得住 tool进度 事件', () => {
  const 装配文 = readFileSync(join(程序根, '小宿主', '界面', 'src', '流装配.js'), 'utf8')
  assert.ok(装配文.includes('工具进度'), '装配器要认 tool进度')
  assert.ok(装配文.includes('当前工具.进展'), '进展要挂在当前那张卡上')
  const 发送文 = readFileSync(join(程序根, '小宿主', '界面', 'src', '发送.js'), 'utf8')
  assert.ok(发送文.includes("obj.kind === 'tool进度'"), '发送流程要处理 tool进度')
  const 部件文 = readFileSync(join(程序根, '小宿主', '界面', 'src', '部件.jsx'), 'utf8')
  assert.ok(部件文.includes('正在跑'), '工具卡要显示那行灰字')
})
test('宿主挂在根上的工具服务要把上下文透传给内核（真机断点在这）', async () => {
  // 2026-12-22 真机踩的坑：内核把「该停」「进度」放在第三个参数里，
  // 宿主那层包装器以前只收两个参数，第三个被悄悄丢掉——
  // 于是命令工具永远收不到停止信号，也永远推不出进度。
  // 单测直测 ToolService 是过的，只有走宿主这层才断，所以这条测试钉住包装器。
  const { ToolsService } = await 导('小宿主/应用.js')
  // 不走 Cordis 立根：只用原型上的执行包装器，配一个假的服务实例。
  const 服务 = Object.create(ToolsService.prototype)
  let 收到 = null
  服务.工具 = {
    执行: async (名, 参数, 上下文) => { 收到 = 上下文; return '好了' },
  }
  const 该停 = () => false
  const 进度 = () => {}
  const 出 = await 服务.执行('假工具', {}, { 该停, 进度 })
  assert.equal(出, '好了')
  assert.equal(收到.该停, 该停, '该停得穿过宿主这层到工具里')
  assert.equal(收到.进度, 进度, '进度得穿过宿主这层到工具里')
})
