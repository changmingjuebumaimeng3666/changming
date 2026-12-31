// 工作台的执行进程（2026-11-29）
// 每次只干一件事：读请求文件 → 干活 → 写结果文件 → 退出。
// 不用管道（沙箱挡），全走文件。
//
// 三条硬规矩写死在这里：
//   1. 只许在地盘里动，别的路径一律拒。
//   2. 删除不直接删，移进地盘里的「回收」。
//
// 2026-12-31：原来还有第四条「命令里出现地盘外的绝对路径，一律拒」，
// 那条住在已经删掉的 run 分支里（查命令）。命令这条路归「后台任务」插件管，
// 它的路径判据在 核心/工作台.js 与 核心/守门.js，这里不再重复一份。

import { readFileSync, writeFileSync, mkdirSync, existsSync, readdirSync, statSync, renameSync, realpathSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { join, resolve, basename, dirname } from 'node:path'
import { 在任一根内 } from './路径范围.js'
import { 静默 } from './日志.js'
import { 记审计 } from './审计.js'

const 请求文件 = process.argv[2]
const 结果文件 = process.argv[3]

function 写回(结果) {
  try {
    writeFileSync(结果文件, JSON.stringify(结果), 'utf8')
  } catch {
    // 写不回去也没辙
  }
  process.exit(结果?.错误 ? 1 : 0)
}

let 请求
try {
  请求 = JSON.parse(readFileSync(请求文件, 'utf8'))
} catch (e) {
  写回({ 错误: '请求读不了：' + (e?.message ?? e) })
}

const 地盘 = resolve(String(请求.地盘 ?? ''))
// 审计写哪儿由宿主推导后传来（2026-12-11）：这里以前写死 D 盘，本机没那个目录。
const 审计路 = String(请求.审计路 ?? '')
// 额外允许的根（自留地）：这儿也随便动
// 策略守门（2026-12-06）：边界以这次调用的策略为准，不各说各话。
const 额外 = [
  ...(Array.isArray(请求.额外根) ? 请求.额外根 : []),
  ...(Array.isArray(请求.策略?.额外可写根) ? 请求.策略.额外可写根 : []),
  ...(typeof 请求.策略?.临时区 === 'string' && 请求.策略.临时区 !== '' ? [请求.策略.临时区] : []),
].map((x) => resolve(String(x)))
const 允许们 = [...new Set([地盘, ...额外])]
if (地盘 === '' || !existsSync(地盘)) 写回({ 错误: '地盘不存在：' + 地盘 })

/** 路径必须在地盘里。 */
function 守住(路径) {
  const 全 = resolve(地盘, String(路径 ?? '.'))
  // 跟随符号链接：目标存在就取真实路径，不存在就把父目录取真实路径再拼回来
  let 真 = 全
  try {
    真 = realpathSync(全)
  } catch {
    try { 真 = join(realpathSync(dirname(全)), basename(全)) } catch { 真 = 全 }
  }
  // 允许们的真实路径（跟随符号链接），再用统一判断
  const 真根们 = 允许们.map((根) => {
    try { return realpathSync(根) } catch { return 根 }
  })
  if (!在任一根内(真, 真根们)) throw new Error('越界：' + 路径)
  return 真
}

function 干活() {
  const 做 = String(请求.做 ?? '')
  try {
    if (做 === 'list') {
      const 全 = 守住(请求.路径)
      if (!existsSync(全)) return 写回({ 结果: '（没有这个目录）' })
      const 条目 = readdirSync(全, { withFileTypes: true }).slice(0, 300)
      return 写回({ 结果: 条目.map((e) => (e.isDirectory() ? e.name + '/' : e.name)).join('\n') })
    }
    if (做 === 'read') {
      const 全 = 守住(请求.路径)
      if (!existsSync(全)) return 写回({ 结果: '（没有这个文件）' })
      const st = statSync(全)
      if (st.isDirectory()) return 写回({ 结果: '（这是目录，不是文件）' })
      if (st.size > 2 * 1024 * 1024) return 写回({ 错误: '文件太大（' + Math.round(st.size / 1024) + 'KB）' })
      const 行 = readFileSync(全, 'utf8').split('\n')
      const 上限 = Math.max(1, Number(请求.行数) || 400)
      const 取 = 行.slice(0, 上限).join('\n')
      return 写回({ 结果: 行.length > 上限 ? 取 + `\n…（还有 ${行.length - 上限} 行）` : 取 })
    }
    if (做 === 'write') {
      const 全 = 守住(请求.路径)
      mkdirSync(join(全, '..'), { recursive: true })
      // 覆盖前先留一份旧的到回收
      if (existsSync(全)) {
        const 回收 = join(地盘, '回收')
        mkdirSync(回收, { recursive: true })
        const 名 = basename(全) + '.' + Date.now() + '.bak'
        try { renameSync(全, join(回收, 名)) } catch (e) { 静默(e, '工作台-进程') }
      }
      writeFileSync(全, String(请求.内容 ?? ''), 'utf8')
      // 写完立刻贴低标签（2026-12-06）：不贴的话，沙箱里连自己写的文件都删不掉。
      try { execFileSync('icacls', [全, '/setintegritylevel', 'L'], { stdio: 'ignore' }) } catch (e) {
        // 贴标签失败要留痕（2026-12-11）：以前写死 D 盘一个不存在的目录，越界时恰好没记录。
        const 记下了 = 记审计(审计路, { 事: '贴标签失败', 路径: 全, 说明: String(e?.message ?? e) })
        if (!记下了) 静默(e, '工作台-进程（审计也没写下来）')
      }
      return 写回({ 结果: '写好了：' + 请求.路径 + '（' + String(请求.内容 ?? '').length + ' 字）' })
    }
    if (做 === 'remove') {
      const 全 = 守住(请求.路径)
      if (!existsSync(全)) return 写回({ 结果: '（没有这个文件）' })
      const 回收 = join(地盘, '回收')
      mkdirSync(回收, { recursive: true })
      const 名 = basename(全) + '.' + Date.now() + '.del'
      renameSync(全, join(回收, 名))
      return 写回({ 结果: '移进回收了：' + 名 + '（没真删，随时能拿回来）' })
    }
    if (做 === '重标') {
    // 维护动作（2026-12-06）：把目录下已有文件补上低完整性标签，让沙箱里能删。
    const 根 = 守住(String(请求.路径 ?? '.'))
    // 2026-12-11：只许标地盘。昨天今天各出过一次——有人把整个程序目录标成 Low，
    // 启动器一继承就降级，容器建进程报 5，查半天才发现。
    if (!在任一根内(根, [resolve(地盘)])) {
      return 写回({ 错误: '重标只用于地盘（' + 地盘 + '），不许标程序目录或家目录' })
    }
    let 改了 = 0
    const 走 = (dir) => {
      for (const 名 of readdirSync(dir)) {
        const p2 = join(dir, 名)
        let st
        try { st = statSync(p2) } catch { continue }
        if (st.isDirectory()) { try { execFileSync('icacls', [p2, '/setintegritylevel', '(OI)(CI)L'], { stdio: 'ignore' }) } catch (e) { 静默(e, '工作台-进程') } ; 走(p2); continue }
        try { execFileSync('icacls', [p2, '/setintegritylevel', 'L'], { stdio: 'ignore' }); 改了 += 1 } catch (e) { 静默(e, '工作台-进程') }
      }
    }
    try { 走(根) } catch (e) { 写回({ 错误: '重标失败：' + (e?.message ?? e) }) }
    写回({ 结果: '重标完成：' + 根 + '，处理 ' + 改了 + ' 个文件' })
    return
  }

  // 2026-12-31：原来这里有一条 做==='run' 的分支（跑命令 + 查命令 + 一整套 spawn + 降级处理），
  // 全仓没有任何调用方——命令这条路早归「后台任务」插件管了（run_command / run_background → 后台任务.起）。
  // 留着它等于养着第二条没人走、也没接检查点与退出码的命令执行路径：
  // 哪天有人把它接上，就多出一条绕过检查点与结构化退出码的口子。这里删掉。
    写回({ 错误: '不认识的活：' + 做 })
  } catch (e) {
    写回({ 错误: String(e?.message ?? e) })
  }
}
干活()
