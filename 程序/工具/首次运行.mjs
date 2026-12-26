// 首次运行向导（2026-12-13）
//
// 给第一次拿到这份代码的人：查环境、装依赖、把路径摆正、建目录、备好钥匙位，最后说清下一步。
// 只在 clone 出来的目录里跑，不碰记忆库，不联网上传任何东西。
//
// 用法：
//   node 程序\工具\首次运行.mjs
//   程序\工具\首次运行.cmd        （双击也行）
import { existsSync, copyFileSync, readFileSync } from 'node:fs'
import { join, resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { spawnSync } from 'node:child_process'

import { 首启整家 } from '../../小宿主/宿主/首启.js'
import { 造配置 } from '../核心/配置.js'

const 这里 = dirname(fileURLToPath(import.meta.url))
const 长命根 = resolve(这里, '..', '..')
const 小宿主根 = join(长命根, '小宿主')

function 说(...行) { for (const l of 行) console.log(l) }
function 头(文) { 说('', '── ' + 文 + ' ──') }

头('一 · 环境')
const 大版本 = Number(process.versions.node.split('.')[0])
if (!Number.isFinite(大版本) || 大版本 < 24) {
  说('[停] 这套代码要 Node 24 或更新，你这台是 ' + process.versions.node + '。')
  说('     去 https://nodejs.org 装一个新版本，再跑一次。')
  process.exit(1)
}
说('· Node ' + process.versions.node + '（要 24 或更新）✓')
if (process.platform !== 'win32') {
  说('[停] 目前只支持 Windows 10/11：沙箱走 App Container，执行器是 Windows 程序。')
  process.exit(1)
}
头('二 · 依赖')
const cordis = join(小宿主根, 'node_modules', '@deepseek-ai', 'cordis')
if (existsSync(cordis)) {
  说('· 依赖已经装过了，跳过。（想重装：删掉 小宿主\\node_modules 再跑一次）')
} else {
  const npm = process.platform === 'win32' ? 'npm.cmd' : 'npm'
  说('· 正在装依赖（npm --prefix 小宿主 install），第一次会有点慢……')
  // --omit=optional：默认不装本地语音那套大件（sherpa-onnx 要下二进制，慢且容易卡）。
  // 想要离线语音的人再跑一次 npm run setup:full。
  const r = spawnSync(npm, ['--prefix', 小宿主根, 'install', '--omit=optional'], { stdio: 'inherit', shell: process.platform === 'win32' })
  if (r.status !== 0) {
    说('[停] 依赖没装上。把网络通好再跑一次。')
    process.exit(1)
  }
  说('· 依赖装好了 ✓（没装本地语音那套大件；想要离线语音再跑 npm run setup:full）')
}

头('三 · 位置')
const { 读配置, 写配置 } = 造配置(小宿主根)
const 位置 = 读配置()
const { 报告, 位置: 新位置 } = 首启整家({
  位置,
  程序根: 长命根,
  会话目录: join(小宿主根, 'sessions'),
})
if (报告.搬家) {
  写配置({
    ...位置,
    ...新位置,
    _旧位置: {
      记忆根: 位置.记忆根, 地盘: 位置.地盘, 允许根: 位置.允许根,
      可写根: 位置.可写根, 沙箱额外根: 位置.沙箱额外根,
    },
  })
  说('· ' + 报告.提示)
}
说('· 家（记忆）：' + 新位置.记忆根)
说('· 地盘：' + 新位置.地盘)
说('· 允许根：' + 新位置.允许根)
if (报告.建了.length > 0) 说('· 建了 ' + 报告.建了.length + ' 个目录')
if (报告.失败.length > 0) {
  说('[停] 有目录建不出来：')
  for (const f of 报告.失败) 说('   ' + f)
  process.exit(1)
}
头('四 · 执行器')
const 插件目录 = join(长命根, '程序', '插件')
const 启动器们 = ['启动器-受限令牌.exe', '启动器-容器.exe', '启动器-沙箱.exe']
const 缺 = 启动器们.filter((名) => !existsSync(join(插件目录, 名)))
if (缺.length === 0) {
  说('· 三个执行器都在 ✓')
} else {
  说('· 缺 ' + 缺.join('、') + '，正在编（用系统自带的 .NET 编译器，不用装任何东西）……')
  const 构建 = join(长命根, '程序', '工具', '构建-启动器.cmd')
  const r = spawnSync(process.env.ComSpec || 'cmd.exe', ['/c', 构建], { stdio: 'inherit' })
  const 还在 = 启动器们.filter((名) => !existsSync(join(插件目录, 名)))
  if (还在.length === 0) 说('· 执行器编好了 ✓')
  else {
    说('[停] 还有 ' + 还在.join('、') + ' 没编出来。')
    说('     自己编也行：程序\\工具\\构建-启动器.cmd（要 .NET Framework 4.x，系统一般自带）')
    说('     这只影响外来插件的隔离档，主功能不受影响，接着往下走就行。')
  }
}

头('五 · 钥匙')
const env路 = join(小宿主根, '.env')
if (!existsSync(env路)) {
  const 样板 = join(小宿主根, '.env.example')
  if (existsSync(样板)) {
    copyFileSync(样板, env路)
    说('· 没有 .env，照样板复制了一份（里面还没有真钥匙）')
  } else {
    说('· 没找到 .env.example，钥匙得按接口文档自己填')
  }
} else {
  说('· .env 在')
}
let 有钥匙 = false
try {
  const m = readFileSync(env路, 'utf8').match(/^\s*DEEPSEEK_API_KEY\s*=\s*(\S+)\s*$/m)
  有钥匙 = Boolean(m && m[1])
} catch { /* 没 .env 就当没钥匙 */ }
if (有钥匙) 说('· 钥匙已填 ✓')
else 说('· 还没填钥匙。两种填法：界面「设置」里填（会自动同步进 .env），或者直接编辑 小宿主\\.env 的 DEEPSEEK_API_KEY')

头('六 · 下一步')
说('1) 起服务：npm start')
说('2) 浏览器打开：http://127.0.0.1:' + (新位置.端口 ?? 8123))
说('3) 想让外来插件安全地跑（要管理员权限，会弹一次授权框）：')
说('   程序\\工具\\引导.cmd')
说('   不做引导也能用——只是外来插件不加载，这是故意的。')
说('4) 「通行证」插件默认不挂：它能让模型临时把自己的沙箱关掉，默认不给这把钥匙。')
说('   要用自己开——插件页写着怎么开。')
说('5) 语义检索（懂意思的那种）是可选件：不装也能用，检索退回关键词匹配。')
说('   想装：npm --prefix 程序\\dsh-metabolism install（约 470MB，首次用会自己下模型）')
说('')
说('装好了。')
