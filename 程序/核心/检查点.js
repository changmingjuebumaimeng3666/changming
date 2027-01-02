// 检查点（2026-12-27）
// 文件级安全网：保存/退回「被代理改过或手动圈定」的文件内容。
// 不是备份、不是事务、不是影子 Git；只管文件内容，不管命令副作用、网络和外部改命。
import {
  existsSync, mkdirSync, readdirSync, lstatSync, statSync, readFileSync, writeFileSync,
  appendFileSync, renameSync, unlinkSync, copyFileSync, chmodSync, rmSync,
} from 'node:fs'
import { gzipSync, gunzipSync } from 'node:zlib'
import { join, resolve, relative, isAbsolute, basename, dirname, sep } from 'node:path'
import { createHash, randomBytes } from 'node:crypto'
import { execFileSync } from 'node:child_process'
import { 静默 } from './日志.js'

const 默认配置 = {
  开: true,
  单文件上限MB: 50,
  总上限MB: 2048,
  目录文件上限: 5000,
  保留份数: 100,
  保留天数: 30,
  确认等待秒: 120,
  强制覆盖外部改动默认: false,
  敏感文件名: ['.env', '.env.*', '*.pem', '*.key', 'id_rsa*', 'id_ed25519*', '*凭据*', '*密钥*', '*token*', '*secret*'],
  排除目录: ['.git', 'node_modules', '.venv', '__pycache__', '回收', '_回收', '.检查点', '.临时', '.工具输出', 'dist', 'build'],
  // 关键文件白名单（2026-12-31）：命令前后像只管这几个文件。
  //
  // 为什么是白名单不是排除表：排除表是黑名单，漏一个目录就给出「我管住了」的假信心；
  // 白名单漏一个只是少管一个文件，不会骗人。也不做整根扫描——工作篮十万多个文件、
  // 二十几 GB，整根扫一遍每条命令都要几十秒。
  //
  // 默认这几项是「改了就有后果、平时又很少被动」的东西：人格（宪法、我、相处）、
  // 提示词、技能、角色权限、自留地的笔记。
  // 时间线、代谢日志、茅房索引这些每轮都在变的故意不放进来——放了就是天天误报。
  关键文件: [
    '家/记忆/人格/*.md',
    '家/记忆/人格/*.txt',
    '家/记忆/人格/*.jsonl',
    '家/记忆/人格/*.json',
    '家/记忆/提示词/*.md',
    '家/记忆/技能/*.md',
    '家/记忆/角色型/*/权限.json',
    '家/自留地/*.md',
  ],
  // 命令覆盖（2026-12-31）：命令跑之前留前像、跑完比对。
  命令覆盖: true,
  // 全量覆盖（2027-01-03）：命令前后把可写根整根扫一遍，比出到底哪些文件变了。
  //
  // 为什么现在敢扫：作者当初的结论是「工作篮十万多个文件、二十几 GB，整根扫一遍每条命令都要几十秒」，
  // 所以只留了关键文件白名单。那个结论是按**内容哈希**算的，不是按遍历算的——
  // 2027-01-03 实测：工作篮三万三千个文件，纯元数据遍历（readdir + stat）热缓存 0.6 秒、
  // 冷缓存 3.2 秒；贵的是给每个文件算哈希。「整根扫」现在是秒级的事。
  //
  // 分层（两条线，别混）：
  //   · 白名单这层存**内容**：改了能退回去。
  //   · 全量这层存**元数据**（大小 + 改写时间）：改了能被认出来，但退不回去。
  // 分层的理由：二十几 GB 的内容存不下（对象库总上限 2 GB），
  // 而「哪些文件被动过」这件事本身就该知道——以前白名单外的改动没人知道。
  命令全量: true,
  // 全量扫描一次最多看多少个文件（超了就记「扫不全」，不假装扫完了）。
  全量文件上限: 200000,
  // 全量扫描不算谁（2027-01-03）：宿主自己会写的运行期目录 / 文件，按名字认（目录整棵子树跳过）。
  //
  // 病根：这些是宿主进程自己的手笔（代谢日志里的模型缓存与心跳状态、压缩归档、时间线、关系史、判断库），
  // 命令跑的那几秒里宿主也可能在写它们。2027-01-03 实测：隔离实例首轮下语义检索模型，
  // 24 MB 的 model_quantized.onnx 落在 记忆\代谢日志\模型，被算成「这条命令还动了 3 个文件」——
  // 报告是假的，那句话还会喂给模型，模型据此以为自己动了那三个文件。
  // 用户内容（人格、提示词、技能、角色权限）归白名单管，不靠这一层；它们照样能发现、能退回。
  // 设成 [] 就恢复「整根都算」的老行为。
  全量排除: ['代谢日志', '茅房', '茅房索引', '关系史', '判断库', '画像', '审计', '回收', '_回收', '时间线.jsonl', '昨天.json'],
  // 命令点另给一份配额，不跟自动/手动/退前保护抢位子。
  命令点保留份数: 30,
  // 一条命令最多看多少个关键文件（防着白名单写太宽）。
  关键文件上限: 500,
}

function 时戳(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`
}
function 时标(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0')
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`
}
function 小写(s) { return process.platform === 'win32' ? s.toLowerCase() : s }
function 在根内(全, 根) {
  const a = 小写(resolve(全))
  const b = 小写(resolve(根))
  if (a === b) return true
  return a.startsWith(b.endsWith(sep) ? b : b + sep)
}
function 同态(a, b) {
  if (a === null || a === undefined || b === null || b === undefined) return a === b
  return Boolean(a.present) === Boolean(b.present) &&
    (a.sha256 ?? '') === (b.sha256 ?? '') && Number(a.size ?? 0) === Number(b.size ?? 0)
}
// 错误码（2026-12-31）：给路由判 HTTP 状态用，别再靠猜消息里的字。
// 语义：conflict=409（状态变了/令牌问题，要重新预览）、notfound=404、bad=400（默认）。
function 带码(码, 文) {
  const e = new Error(文)
  e.code = 码
  return e
}
function 通配正则(图样) {
  return new RegExp('^' + String(图样).replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$', 'i')
}

/**
 * 路径图样转正则（2026-12-31）：给「关键文件」白名单用。
 * * 只在一个名字里（不跨目录分隔符），** 跨目录，? 匹配一个字符。
 */
function 路径正则(图样) {
  const s = String(图样 ?? '').replace(/\\/g, '/')
  let 出 = ''
  for (let i = 0; i < s.length; i += 1) {
    const c = s[i]
    if (c === '*') {
      if (s[i + 1] === '*') {
        i += 1
        if (s[i + 1] === '/') { i += 1; 出 += '(?:.*/)?' } else 出 += '.*'
      } else 出 += '[^/]*'
    } else if (c === '?') 出 += '[^/]'
    else if ('.+^${}()|[]\\'.includes(c)) 出 += '\\' + c
    else 出 += c
  }
  return new RegExp('^' + 出 + '$', 'i')
}
function 规整路(p) { return String(p ?? '').replace(/\\/g, '/') }

export function 造检查点(依赖 = {}) {
  let 当前依赖 = { ...依赖 }
  const 工作篮 = resolve(String(当前依赖.工作篮 ?? ''))
  if (当前依赖.工作篮 === undefined || 当前依赖.工作篮 === '') throw new Error('检查点缺工作篮')
  let 配置源 = 当前依赖.配置
  let 根们 = [工作篮]
  for (const x of [当前依赖.允许根, ...(Array.isArray(当前依赖.允许根们) ? 当前依赖.允许根们 : []), ...(Array.isArray(当前依赖.可写根们) ? 当前依赖.可写根们 : [])]) {
    if (typeof x === 'string' && x.trim() !== '') 根们.push(resolve(x))
  }
  根们 = [...new Set(根们)]
  // 2026-12-31：根校验跟当前环境走，不跟设依赖那一刻的快照走。
  // 环境.js 那次迁移把「会互相覆盖的状态」从模块级单例挪到每根一份（见该文件头注释），
  // 检查点是漏掉的那个：实例里的 根们 是建库那一刻的快照——运行时新增的可写根它不知道，
  // 换过的允许根它也不知道。这里取「实例的根 ∪ 当前环境的根」，是并集不是收窄：
  // 检查点是安全网，宁可多存；子根那一份更窄的允许根不该把宿主的东西挡在门外。
  function 根集合(环) {
    if (!环 || typeof 环 !== 'object') return []
    const 出 = []
    const 推 = (x) => { if (typeof x === 'string' && x.trim() !== '') 出.push(resolve(x)) }
    推(环.允许根)
    for (const x of (Array.isArray(环.允许根们) ? 环.允许根们 : [])) 推(x)
    for (const x of (Array.isArray(环.可写根们) ? 环.可写根们 : [])) 推(x)
    for (const x of (Array.isArray(环.额外根们) ? 环.额外根们 : [])) 推(x)
    推(环.地盘根)
    return [...new Set(出)]
  }

  const 设置 = () => {
    const 原 = typeof 配置源 === 'function' ? 配置源() : 配置源
    const 出 = { ...默认配置, ...(原 && typeof 原 === 'object' ? 原 : {}) }
    // 配置名与方案一致；老字段名继续兼容。
    if (原 && typeof 原 === 'object') {
      if (原.保留点数 !== undefined) 出.保留份数 = 原.保留点数
      if (原.上限MB !== undefined) 出.总上限MB = 原.上限MB
      if (原.单文件MB !== undefined) 出.单文件上限MB = 原.单文件MB
      if (原.目录最多文件 !== undefined) 出.目录文件上限 = 原.目录最多文件
      if (原.排除文件 !== undefined) 出.敏感文件名 = 原.排除文件
      if (原.关键路径 !== undefined) 出.关键文件 = 原.关键路径
      if (原.命令前像 !== undefined) 出.命令覆盖 = 原.命令前像
    }
    return 出
  }
  const 库 = () => join(工作篮, '.检查点')
  const 路 = {
    库: 库, 对象: () => join(库(), 'objects'), 点: () => join(库(), 'points'), 临时: () => join(库(), 'tmp'), 审计: () => join(库(), 'audit.jsonl'),
    // 前像档（2026-12-31）：命令跑之前的快照，落盘——后台任务跨轮次、宿主可能重启，
    // 放内存里等命令跑完再比对是不成立的。
    前像: () => join(库(), '前像'),
    // 发现清单（2027-01-03）：全量层认出来的变化写在这儿，一行一个文件。
    报告: () => join(库(), '报告'),
  }
  function 准备() {
    for (const d of [路.库(), 路.对象(), 路.点(), 路.临时(), 路.前像(), 路.报告()]) mkdirSync(d, { recursive: true })
  }
  function 日志(lv, msg) {
    try { 当前依赖.日志?.[lv]?.(msg) } catch (e) { 静默(e, '检查点') }
  }
  function 审计(条) {
    try { 准备(); appendFileSync(路.审计(), JSON.stringify({ at: new Date().toISOString(), ...条 }) + '\n', 'utf8') } catch (e) { 静默(e, '检查点') }
  }
  function 发事件(obj) {
    try { if (typeof 当前依赖.发事件 === 'function') 当前依赖.发事件(obj) } catch (e) { 静默(e, '检查点') }
  }
  function 配置对象() { return 设置() }
  function 对象路(sha) { return join(路.对象(), sha.slice(0, 2), sha) }
  function 对象在(sha) { return typeof sha === 'string' && sha !== '' && existsSync(对象路(sha)) }
  async function 哈希文件块(全) {
    const { createReadStream } = await import('node:fs')
    return new Promise((好, 坏) => {
      const h = createHash('sha256')
      const s = createReadStream(全)
      s.on('data', (d) => h.update(d))
      s.on('error', 坏)
      s.on('end', () => 好(h.digest('hex')))
    })
  }
  function 对象总字节() {
    let n = 0
    if (!existsSync(路.对象())) return 0
    for (const a of readdirSync(路.对象(), { withFileTypes: true })) {
      if (!a.isDirectory()) continue
      const d = join(路.对象(), a.name)
      for (const f of readdirSync(d, { withFileTypes: true })) {
        if (f.isFile()) { try { n += statSync(join(d, f.name)).size } catch (e) { 静默(e, '检查点') } }
      }
    }
    return n
  }
  function 存对象验证(字节数) {
    const 限 = Math.max(1, Number(设置().总上限MB) || 2048) * 1024 * 1024
    if (对象总字节() + 字节数 > 限) throw new Error('检查点存储总上限已满，没有写入：这次文件没有改动')
  }
  function 存好一个对象(sha, 来源临时) {
    const 目 = dirname(对象路(sha))
    mkdirSync(目, { recursive: true })
    if (existsSync(对象路(sha))) { try { unlinkSync(来源临时) } catch (e) { 静默(e, '检查点') }; return }
    try { renameSync(来源临时, 对象路(sha)) } catch (e) {
      try { copyFileSync(来源临时, 对象路(sha)); unlinkSync(来源临时) } catch (e2) { 静默(e2, '检查点'); throw e2 }
    }
  }
  async function 存盘内容盘(全) {
    const st = lstatSync(全)
    const sha = await 哈希文件块(全)
    if (对象在(sha)) return { present: true, sha256: sha, size: st.size, mtimeMs: Math.round(st.mtimeMs) }
    存对象验证(st.size)
    const 临 = join(路.临时(), 'obj-' + randomBytes(8).toString('hex'))
    copyFileSync(全, 临)
    存好一个对象(sha, 临)
    return { present: true, sha256: sha, size: st.size, mtimeMs: Math.round(st.mtimeMs) }
  }
function 敏感名(全) {
    const b = basename(全)
    return (设置().敏感文件名 || []).some((图) => 通配正则(图).test(b))
  }
  function 是排除目录(名) {
    return (设置().排除目录 || []).some((x) => String(x).toLowerCase() === String(名).toLowerCase())
  }
  // 全量层那份「宿主自写」名单在 扫全量 里取（循环外一次取好，见那里的注释）。
  // 路径里任一段落在排除目录表里就算。只看相对于某个根的那部分，
  // 否则允许根本身叫 dist 之类的会被误伤。
  function 路径含排除目录(全, 根们们) {
    for (const r of (根们们 || [])) {
      if (!在根内(全, r)) continue
      const 相对 = relative(resolve(r), resolve(全))
      if (!相对) continue
      const 段们 = 相对.split(/[\\/]+/).filter(Boolean)
      if (段们.some((段) => 是排除目录(段))) return true
    }
    return false
  }
  function 是普通路径(全) {
    try {
      const st = lstatSync(全)
      return st.isFile() && !st.isSymbolicLink()
    } catch (e) { return false }
  }
  function 校验可存路径(输入, 挡宪法 = true) {
    if (typeof 输入 !== 'string' || 输入.trim() === '') throw new Error('检查点路径不能为空')
    if (输入.includes('\0')) throw new Error('检查点路径不合法')
    const 全 = resolve(isAbsolute(输入) ? 输入 : join(工作篮, 输入))
    if (!根们.some((r) => 在根内(全, r))) throw new Error('路径不在允许范围内：' + 输入)
    if (挡宪法 && basename(全).toLowerCase() === '宪法.md') throw new Error('宪法不进检查点')
    return 全
  }
  function 校验恢复路径(全) {
    if (typeof 全 !== 'string' || !isAbsolute(全)) throw new Error('检查点里的路径不合法')
    if (!根们.some((r) => 在根内(全, r))) throw new Error('路径不在允许范围内')
    if (basename(全).toLowerCase() === '宪法.md') throw new Error('宪法不进检查点')
    return resolve(全)
  }
  function 现态(全) {
    const st = lstatSync(全)
    if (st.isSymbolicLink()) return { present: false, 原因: '符号链接' }
    if (!st.isFile()) return { present: false, 原因: '不是普通文件' }
    return { present: true, size: st.size, mtimeMs: Math.round(st.mtimeMs) }
  }
  // 元态：只有大小和改写时间，不算哈希。命令后校验先比这个，
  // 一样的直接跳过——哈希只给真的可能变了的那几个文件（2026-12-31）。
  function 元态(全) {
    try {
      const st = lstatSync(全)
      if (st.isSymbolicLink()) return { present: false, 原因: '符号链接' }
      if (!st.isFile()) return { present: false, 原因: '不是普通文件' }
      return { present: true, size: st.size, mtimeMs: Math.round(st.mtimeMs) }
    } catch (e) {
      if (e.code === 'ENOENT') return { present: false }
      return { present: false, 原因: '读不到' }
    }
  }
  async function 现态哈希(全) {
    let st
    try { st = lstatSync(全) } catch (e) { if (e.code === 'ENOENT') return { present: false }; throw e }
    if (st.isSymbolicLink()) return { present: false, 原因: '符号链接' }
    if (!st.isFile()) return { present: false, 原因: '不是普通文件' }
    const sha = await 哈希文件块(全)
    return { present: true, sha256: sha, size: st.size, mtimeMs: Math.round(st.mtimeMs) }
  }
  function 父目录安全(全) {
    let d = dirname(全)
    while (d && d !== dirname(d)) {
      try {
        const st = lstatSync(d)
        if (st.isSymbolicLink() || !st.isDirectory()) return false
      } catch (e) { if (e.code !== 'ENOENT') return false }
      if (根们.some((r) => 小写(resolve(r)) === 小写(d))) break
      d = dirname(d)
    }
    return true
  }
  async function 对象完好(态) {
    if (!态?.present) return true
    if (!对象在(态.sha256)) return false
    try {
      if (statSync(对象路(态.sha256)).size !== 态.size) return false
      return (await 哈希文件块(对象路(态.sha256))) === 态.sha256
    } catch (e) { return false }
  }

  async function 读全部点() {
    if (!existsSync(路.点())) return []
    const 出 = []
    for (const f of readdirSync(路.点(), { withFileTypes: true })) {
      if (!f.isFile() || !f.name.endsWith('.json')) continue
      try {
        const 点 = JSON.parse(readFileSync(join(路.点(), f.name), 'utf8'))
        if (点 && typeof 点.id === 'string' && Number.isFinite(Number(点.seq))) 出.push(点)
      } catch (e) { 静默(e, '检查点') }
    }
    出.sort((a, b) => Number(a.seq) - Number(b.seq))
    return 出
  }
  async function 写点文件(点) {
    准备()
    const 临 = join(路.临时(), '点-' + randomBytes(8).toString('hex') + '.json')
    writeFileSync(临, JSON.stringify(点, null, 2), 'utf8')
    const 终 = join(路.点(), 点.id + '.json')
    try { renameSync(临, 终) } catch (e) { try { unlinkSync(终) } catch (e2) { 静默(e2, '检查点') }; renameSync(临, 终) }
  }
  function 算摘要(点) {
    const 文件们 = Array.isArray(点.entries) ? 点.entries : []
    return {
      fileCount: 文件们.length,
      newCount: 文件们.filter((x) => !x.before?.present).length,
      totalBytes: 文件们.reduce((n, x) => n + Number(x.before?.size ?? x.after?.size ?? 0), 0),
    }
  }
  function 轻点(点) {
    return {
      id: 点.id, seq: 点.seq, kind: 点.kind, title: 点.title, createdAt: 点.createdAt,
      session: 点.session ?? '', anchorSeq: 点.anchorSeq ?? null,
      fileCount: 点.summary?.fileCount ?? (点.entries?.length ?? 0),
      totalBytes: 点.summary?.totalBytes ?? 0, complete: 点.complete !== false, trigger: 点.trigger ?? '',
    }
  }
  async function 新建点(数据) {
    const 全部 = await 读全部点()
    const seq = Math.max(0, ...全部.map((p) => Number(p.seq) || 0)) + 1
    const d = new Date()
    const 点 = {
      schema: 1, id: `cp-${时标(d)}-${String(seq).padStart(4, '0')}`, seq,
      kind: 数据.kind, title: String(数据.title || '检查点'), createdAt: d.toISOString(),
      session: String(数据.session ?? ''), anchorSeq: 数据.anchorSeq ?? null,
      source: 数据.source ?? '', trigger: 数据.trigger ?? '', scope: 数据.scope ?? null,
      complete: 数据.complete !== false, entries: 数据.entries ?? [], skipped: 数据.skipped ?? [],
      summary: {}, ...(数据.extra ?? {}),
    }
    点.summary = 算摘要(点)
    await 写点文件(点)
    审计({ 动作: '建档', id: 点.id, kind: 点.kind, 文件: 点.summary.fileCount, 字节: 点.summary.totalBytes })
    return 点
  }
  async function 存点(点) {
    点.summary = 算摘要(点)
    await 写点文件(点)
  }
  async function 读点(id) {
    if (typeof id !== 'string' || !/^[A-Za-z0-9._-]+$/.test(id)) throw new Error('检查点编号不合法')
    const 全 = join(路.点(), id + '.json')
    if (!existsSync(全)) throw 带码('notfound', '找不到这个检查点：' + id)
    return JSON.parse(readFileSync(全, 'utf8'))
  }
  async function 删点(点) {
    try { unlinkSync(join(路.点(), 点.id + '.json')) } catch (e) { 静默(e, '检查点') }
  }
  async function 清旧内() {
    const 全部 = await 读全部点()
    if (全部.length === 0) return { removed: 0 }
    const 设 = 设置()
    const 份数 = Math.max(1, Number(设.保留份数) || 100)
    const 天数 = Math.max(1, Number(设.保留天数) || 30)
    const 最早自动 = 全部.find((p) => p.kind === 'auto')
    const 最新安全 = [...全部].reverse().find((p) => p.kind === 'safety')
    const 最新命令 = [...全部].reverse().find((p) => p.kind === 'cmd')
    const 要删 = new Set()
    // 分 kind 配额（2026-12-31）：命令点另给一份，不跟自动/手动/退前保护抢位子。
    // 以前所有 kind 一起按 seq 排——命令点一起来，自动点会被挤掉；
    // 而自动点是文件工具的救命网，不该让命令点把它顶没。
    const 命令份数 = Math.max(1, Number(设.命令点保留份数) || 30)
    const 非命令 = 全部.filter((p) => p.kind !== 'cmd').sort((a, b) => Number(b.seq) - Number(a.seq))
    for (let i = 份数; i < 非命令.length; i += 1) 要删.add(非命令[i].id)
    const 命令们 = 全部.filter((p) => p.kind === 'cmd').sort((a, b) => Number(b.seq) - Number(a.seq))
    for (let i = 命令份数; i < 命令们.length; i += 1) 要删.add(命令们[i].id)
    const 线 = Date.now() - 天数 * 86400000
    for (const p of 全部) if (Date.parse(p.createdAt) < 线) 要删.add(p.id)
    if (最早自动) 要删.delete(最早自动.id)
    if (最新安全) 要删.delete(最新安全.id)
    if (最新命令) 要删.delete(最新命令.id)
    const 留 = 全部.filter((p) => !要删.has(p.id))
    for (const p of 全部) if (要删.has(p.id)) await 删点(p)
    const 引用 = new Set()
    for (const p of 留) for (const e of (p.entries || [])) {
      for (const 态 of [e.before, e.after]) if (态?.present && 态.sha256) 引用.add(态.sha256)
    }
    // 待用的前像档也算引用（2026-12-31）：它还没变成点，对象不能先被回收掉。
    // 一天前的残留（宿主崩了、命令没跑完）直接扔掉：命令老早跑完了，留着只是占地方。
    if (existsSync(路.前像())) {
      const 过线 = Date.now() - 86400000
      for (const f of readdirSync(路.前像(), { withFileTypes: true })) {
        if (!f.isFile()) continue
        const 全 = join(路.前像(), f.name)
        try {
          if (statSync(全).mtimeMs < 过线) { unlinkSync(全); continue }
          const 档 = JSON.parse(readFileSync(全, 'utf8'))
          for (const e of (档.entries || [])) if (e.before?.present && e.before.sha256) 引用.add(e.before.sha256)
        } catch (e) { 静默(e, '检查点') }
      }
    }
    let 删对象 = 0
    if (existsSync(路.对象())) {
      for (const a of readdirSync(路.对象(), { withFileTypes: true })) {
        if (!a.isDirectory()) continue
        const d = join(路.对象(), a.name)
        for (const f of readdirSync(d, { withFileTypes: true })) {
          if (f.isFile() && !引用.has(f.name)) { try { unlinkSync(join(d, f.name)); 删对象 += 1 } catch (e) { 静默(e, '检查点') } }
        }
        try { if (readdirSync(d).length === 0) rmSync(d, { recursive: false }) } catch (e) { 静默(e, '检查点') }
      }
    }
    let 清临时 = 0
    try {
      if (existsSync(路.临时())) {
        const 过线 = Date.now() - 3600000
        for (const f of readdirSync(路.临时(), { withFileTypes: true })) {
          if (!f.isFile()) continue
          const 全 = join(路.临时(), f.name)
          try { if (statSync(全).mtimeMs < 过线) { unlinkSync(全); 清临时 += 1 } } catch (e) { 静默(e, '检查点') }
        }
      }
    } catch (e) { 静默(e, '检查点') }
    if (要删.size > 0 || 删对象 > 0 || 清临时 > 0) 审计({ 动作: '清理', removed: 要删.size, objectsRemoved: 删对象, tmpRemoved: 清临时 })
    return { removed: 要删.size, objectsRemoved: 删对象, tmpRemoved: 清临时 }
  }
  function 夹(异步) {
    let 链 = Promise.resolve()
    return (fn) => {
      const r = 链.then(fn, fn)
      链 = r.catch(() => {})
      return r
    }
  }
  const 串行器 = 夹()
  const 自动态 = new Map()
  const 令牌表 = new Map()
  const 询问表 = new Map()
  const 自动键 = (会话号, 锚) => `${String(会话号 ?? '')}|${String(锚 ?? '')}`
  function 自动态取(会话号, 锚) {
    const k = 自动键(会话号, 锚)
    let s = 自动态.get(k)
    if (!s) { s = { 会话号: String(会话号), 锚seq: 锚, entries: new Map(), pending: new Map(), skipped: new Map(), pointId: null }; 自动态.set(k, s) }
    return s
  }
  function 仍有效(会话号, 锚) { return (会话号 !== undefined && 会话号 !== null && String(会话号) !== '') && 锚 !== undefined && 锚 !== null && Number.isFinite(Number(锚)) }

  // 自动前像：在工具确认写入之前调用。返回的凭据必须交回 自动记后。
  async function 自动前像(参数 = {}) {
    const 设 = 设置()
    if (设.开 === false) return null
    // 2026-12-31：原来这里还有个「内容」参数（调用方直接给新内容、不必先落盘），
    // 三处调用方都不传它，那个分支是死代码——已连同 存盘内容字() 一起删掉。
    const { 会话号, 锚seq, 路径, 操作 = 'write' } = 参数
    // 没有锚点也是「不做」的一种。以前这里静默返回 null，工具以为存上了、什么都不说——
    // 现在按跳过处理，把原因带出去，别让人以为有前像。
    if (!仍有效(会话号, 锚seq)) return { key: '', path: String(路径 ?? ''), 跳过: true, 原因: '这一轮没有锚点（检查点轮为空），不入检查点' }
    if (typeof 路径 !== 'string' || 路径.trim() === '') return null
    const 全 = resolve(路径)
    // 2026-12-31：根校验用「实例的根 ∪ 当前环境的根」，不只认建库那一刻的快照。
    // 写工具已经被守门和挡宪法拦过一遍，这里再核一次是纵深防御——自动前像 是导出的，
    // 插件直接调也能把允许范围外的文件存进库。
    const 校验根们 = [...new Set([...根们, ...根集合(参数.环境)])]
    if (!校验根们.some((r) => 在根内(全, r))) throw new Error('路径不在允许范围内：' + 路径)
    if (basename(全).toLowerCase() === '宪法.md') throw new Error('宪法不进检查点')
    return await 串行器(async () => {
      准备()
      const s = 自动态取(会话号, 锚seq)
      if (s.entries.has(全)) return { key: 自动键(会话号, 锚seq), path: 全, 已记: true }
      if (s.pending.has(全)) return { key: 自动键(会话号, 锚seq), path: 全, 待写: true }
      const p = (v) => s.pending.set(全, v)
      // 2026-12-31：排除目录也要查。以前只有手动打点与预览遍历查，
      // 于是对 .检查点\...、node_modules\... 做 write_file/edit_file 会把库自己的东西存进库。
      // 按敏感文件那样跳过（不拦写入），只是不进点。
      if (路径含排除目录(全, 校验根们)) {
        const 凭 = { key: 自动键(会话号, 锚seq), path: 全, 跳过: true, 原因: '排除目录不自动存', 操作 }
        p({ 跳过: true, 凭 })
        return 凭
      }
      if (敏感名(全)) {
        const 凭 = { key: 自动键(会话号, 锚seq), path: 全, 跳过: true, 原因: '敏感文件不自动存', 操作 }
        p({ 跳过: true, 凭 })
        return 凭
      }
      let st
      try { st = lstatSync(全) } catch (e) {
        if (e.code !== 'ENOENT') throw new Error('检查点读不到 ' + 全 + '：' + (e.message || e))
        p({ 跳过: false, 操作, before: { present: false } })
        return { key: 自动键(会话号, 锚seq), path: 全, 新文件: true }
      }
      if (st.isSymbolicLink()) {
        const 凭 = { key: 自动键(会话号, 锚seq), path: 全, 跳过: true, 原因: '符号链接不自动存', 操作 }
        p({ 跳过: true, 凭 })
        return 凭
      }
      if (!st.isFile()) {
        const 凭 = { key: 自动键(会话号, 锚seq), path: 全, 跳过: true, 原因: '不是普通文件', 操作 }
        p({ 跳过: true, 凭 })
        return 凭
      }
      const 限 = Math.max(1, Number(设.单文件上限MB) || 50) * 1024 * 1024
      if (st.size > 限) throw new Error(`文件超过检查点单文件上限（${Math.round(限 / 1048576)}MB），没有写入：${全}`)
      let before
      try {
        before = await 存盘内容盘(全)
      } catch (e) {
        s.pending.delete(全)
        throw e instanceof Error ? e : new Error(String(e))
      }
      before.mtimeMs = Math.round(before.mtimeMs)
      p({ 跳过: false, 操作, before })
      return { key: 自动键(会话号, 锚seq), path: 全, 新文件: !before.present }
    })
  }

  async function 自动记后(凭据, 回执 = {}) {
    if (!凭据 || typeof 凭据 !== 'object' || !凭据.key) return null
    const 设 = 设置()
    if (设.开 === false) return null
    const 成功 = 回执.成功 !== false
    return await 串行器(async () => {
      const s = 自动态.get(凭据.key)
      if (!s) return null
      const 全 = 凭据.path
      if (凭据.跳过) {
        s.pending.delete(全)
        const 原因 = 凭据.原因 || '敏感文件不自动存'
        s.skipped.set(全, 原因)
        if (s.pointId) {
          try {
            const 点 = await 读点(s.pointId)
            if (!点.skipped.some((x) => x.path === 全)) 点.skipped.push({ path: 全, reason: 原因 })
            await 存点(点)
          } catch (e) { 静默(e, '检查点') }
        }
        return { skipped: 原因 }
      }
      if (凭据.已记 || s.entries.has(全)) {
        if (!成功) return null
        if (s.pointId) {
          try {
            const 点 = await 读点(s.pointId)
            const e = (点.entries || []).find((x) => x.path === 全)
            if (e) {
              try { e.after = await 现态哈希(全) } catch (err) { 静默(err, '检查点') }
              e.ops = Number(e.ops || 1) + 1
              await 存点(点)
            }
          } catch (e) { 静默(e, '检查点') }
        }
        return null
      }
      const 待 = s.pending.get(全)
      if (!待) return null
      if (!成功) {
        s.pending.delete(全)
        return null
      }
      let after
      try { after = await 现态哈希(全) } catch (e) { s.pending.delete(全); throw new Error('检查点记不下写后状态：' + (e?.message ?? e)) }
      if (!after.present) { s.pending.delete(全); return null }
      const 操作 = 回执.操作 || 待.操作 || 凭据.操作 || '文件写入'
      const entry = { path: 全, before: 待.before, after, ops: 1 }
      let 点
      if (s.pointId) {
        点 = await 读点(s.pointId)
        const 旧 = (点.entries || []).find((x) => x.path === 全)
        if (旧) { 旧.after = after; 旧.ops = Number(旧.ops || 1) + 1 } else 点.entries.push(entry)
        for (const [p, r] of s.skipped) if (!点.skipped.some((x) => x.path === p)) 点.skipped.push({ path: p, reason: r })
        await 存点(点)
      } else {
        s.pointId = null
        const 临时 = await 新建点({
          kind: 'auto', title: `第 ${s.锚seq} 轮 · 自动`, session: s.会话号, anchorSeq: s.锚seq,
          source: 'auto', trigger: 操作, scope: null, complete: true,
          entries: [entry], skipped: [...s.skipped].map(([p, r]) => ({ path: p, reason: r })),
        })
        .catch((e) => { throw e })
        s.pointId = 临时.id
        点 = 临时
      }
      s.pending.delete(全)
      s.entries.set(全, entry)
      try { await 清旧内() } catch (e) { 静默(e, '检查点') }
      try { 发事件({ kind: 'checkpoint', 动作: s.entries.size === 1 ? '建档' : '更新', 点: 轻点(点), 会话号: s.会话号 }) } catch (e) { 静默(e, '检查点') }
      return 轻点(点)
    })
  }

  async function 收尾轮(参数 = {}) {
    return await 串行器(async () => {
      if (参数 && (参数.会话号 !== undefined || 参数.锚seq !== undefined)) {
        const k = 自动键(参数.会话号, 参数.锚seq)
        自动态.delete(k)
        return k
      }
      for (const s of 自动态.values()) {
        s.pending.clear()
      }
      return '已清空本轮挂账'
    })
  }

  // ── 命令覆盖（2026-12-31）──────────────────────────────────────
  // 命令跑之前留一份「关键文件」的前像（落盘），命令跑完比对一遍：
  //   变了 → 记一个 kind:'cmd' 的点（能退回去），并把改动说给模型和用户听；
  //   没变 → 什么都不发生，不留噪音。
  //
  // 范围口径（2026-12-31 定）：跟着环境的根走，不跟守门那个「像在写」的启发式走。
  //   守门判的是「这条命令看起来像在写什么」，`node -e "fs.writeFileSync(...)"` 就漏了；
  //   检查点是安全网，宁可多看几个文件，也不能因为命令长得不像写就放过去。
  //   白名单管「看哪些文件」，环境的根管「允许落在哪儿」。
  function 关键模式们() {
    const 设 = 设置()
    const 们 = Array.isArray(设.关键文件) ? 设.关键文件 : []
    return 们.filter((x) => typeof x === 'string' && x.trim() !== '')
  }
  function 模式解们(模式们, 基准根们) {
    const 出 = []
    for (const 原 of 模式们) {
      const s = String(原).replace(/\\/g, '/').trim()
      if (s === '') continue
      const 全们 = []
      if (/^[A-Za-z]:\//.test(s) || s.startsWith('/')) 全们.push(s)
      else for (const 根 of 基准根们) 全们.push(join(根, ...s.split('/').filter(Boolean)))
      for (const 全 of 全们) {
        const 规 = 全.replace(/\\/g, '/')
        const i = 规.search(/[*?]/)
        let 枚根 = 规
        let 余 = ''
        if (i >= 0) {
          const j = 规.lastIndexOf('/', i)
          枚根 = j < 0 ? '' : 规.slice(0, j)
          余 = 规.slice(j + 1)
        }
        // 深：这个图样要往下钻几层才算数（`*/权限.json` 是一层，`**` 是无限）。
        const 深 = 余.includes('**') ? Infinity : (余.match(/\//g) || []).length
        出.push({ 正则: 路径正则(规), 枚根: 枚根 === '' ? '' : resolve(枚根), 深 })
      }
    }
    return 出
  }
  function 枚举关键文件(解们) {
    const 出 = new Set()
    for (const m of 解们) {
      if (!m.枚根) continue
      let st
      try { st = lstatSync(m.枚根) } catch (e) { continue }
      if (st.isFile()) {
        if (m.正则.test(规整路(m.枚根))) 出.add(m.枚根)
        continue
      }
      if (!st.isDirectory()) continue
      const 递归 = (d, 层) => {
        if (层 > m.深) return
        let 项
        try { 项 = readdirSync(d, { withFileTypes: true }) } catch (e) { return }
        for (const it of 项) {
          const 全 = join(d, it.name)
          if (it.isSymbolicLink()) continue
          if (it.isDirectory()) {
            if (是排除目录(it.name)) continue
            递归(全, 层 + 1)
            continue
          }
          if (!it.isFile()) continue
          if (m.正则.test(规整路(全))) 出.add(全)
        }
      }
      递归(m.枚根, 0)
    }
    return [...出]
  }

  // ---------- 全量层（2027-01-03）：发现变化，不管退回去 ----------

  /**
   * 全量扫描要扫哪些根（2027-01-03）。
   * 只扫「能写的地方」：可写根 + 地盘 + 工作篮。
   * 别的地方被改了也不归这张网管——扫了也是白扫，还慢。
   */
  function 全量根们(环) {
    const 出 = []
    const 推 = (x) => { if (typeof x === 'string' && x.trim() !== '') 出.push(resolve(x)) }
    for (const x of (Array.isArray(环?.可写根们) ? 环.可写根们 : [])) 推(x)
    推(环?.地盘根)
    推(工作篮)
    return [...new Set(出)]
  }

  /**
   * 扫一棵根，收下每个普通文件的元数据（2027-01-03）。
   * 只收「大小 + 改写时间」，不读内容——这一层是发现用的，不是备份。
   * 符号链接跳过：跟的是链接本身，不是它指的东西（那属于路径真实化那一层）。
   */
  function 扫全量(根们们, 上限) {
    const 表 = new Map()
    const 状态 = { 数: 0, 超: false }
    // 名单在循环外取一次（2027-01-03）：设置() 每次都去读配置文件，挂在每个文件上等于
    // 扫三万个文件读三万次配置——宿主里实测把一次扫描从 1.3 秒拖到 11 秒（事件循环整段卡死，
    // 端到端「按停止」那条就是这么被拖过线的）。所以一次取好，循环里只查 Set。
    const 设 = 设置()
    const 排除目录表 = new Set((Array.isArray(设.排除目录) ? 设.排除目录 : []).map((x) => String(x).toLowerCase()))
    // 全量排除（2027-01-03）：宿主自己会写的运行期目录 / 文件（见 默认配置.全量排除），
    // 目录整棵子树跳过、文件按名字跳过。为什么单开一份、不并进 排除目录：排除目录管的是
    // 「不存、不还原」（手动打点、自动前像都看它），这份只影响全量发现，跟用户的名单各管各的。
    const 全量排表 = new Set((Array.isArray(设.全量排除) ? 设.全量排除 : []).map((x) => String(x).toLowerCase()))
    const 走 = (目录) => {
      let 项们
      try { 项们 = readdirSync(目录, { withFileTypes: true }) } catch (e) { return }
      for (const 项 of 项们) {
        if (状态.数 >= 上限) { 状态.超 = true; return }
        const 全 = join(目录, 项.name)
        if (项.isSymbolicLink()) continue
        const 小名 = 项.name.toLowerCase()
        if (项.isDirectory()) {
          if (排除目录表.has(小名)) continue
          if (全量排表.has(小名)) continue   // 宿主自写的运行期目录（2027-01-03）：整棵子树不算
          走(全)
          continue
        }
        if (!项.isFile()) continue
        if (全量排表.has(小名)) continue     // 宿主自写的运行期文件（时间线.jsonl、昨天.json）
        let st
        try { st = lstatSync(全) } catch (e) { continue }
        表.set(全, { size: st.size, mtimeMs: Math.round(st.mtimeMs) })
        状态.数 += 1
      }
    }
    for (const 根 of (根们们 || [])) {
      if (typeof 根 !== 'string' || 根.trim() === '') continue
      if (!existsSync(根)) continue
      走(resolve(根))
    }
    return { 表, 数: 状态.数, 超: 状态.超 }
  }

  /**
   * 全量前后对比（2027-01-03）：命令跑完之后把整根再扫一遍，跟前像比。
   * 比出来的是「哪些文件变了」——元数据，不是内容。
   */
  function 全量差异(号, 档, 设) {
    const 空 = { 全部: [], 毫秒: 0 }
    if (!档?.全量 || 设.命令全量 === false) return 空
    const 起 = Date.now()
    let 前 = null
    try {
      const 档路 = join(路.前像(), 号 + '.全.gz')
      if (!existsSync(档路)) return 空
      前 = JSON.parse(gunzipSync(readFileSync(档路)).toString('utf8'))
    } catch (e) { 静默(e, '检查点'); return 空 }
    const 扫 = 扫全量(Array.isArray(前.根们) ? 前.根们 : [], Math.max(1, Number(设.全量文件上限) || 200000))
    const 前表 = (前.表 && typeof 前.表 === 'object') ? 前.表 : {}
    const 全部 = []
    for (const [p, s] of 扫.表) {
      const 旧 = 前表[p]
      if (旧 === undefined) { 全部.push({ path: p, 类型: '新', 后: s }); continue }
      if (Number(旧[0]) !== Number(s.size) || Number(旧[1]) !== Number(s.mtimeMs)) {
        全部.push({ path: p, 类型: '变', 前: { size: Number(旧[0]), mtimeMs: Number(旧[1]) }, 后: s })
      }
    }
    for (const p of Object.keys(前表)) {
      if (扫.表.has(p)) continue
      全部.push({ path: p, 类型: '删', 前: { size: Number(前表[p][0]), mtimeMs: Number(前表[p][1]) } })
    }
    return { 全部, 毫秒: Date.now() - 起 }
  }

  /**
   * 命令前像（2026-12-31）：命令跑之前把关键文件存一份下来。
   * 落盘（不是内存）：后台任务可能跨轮次才跑完，宿主也可能中间重启。
   */
  async function 命令前像(参数 = {}) {
    const 设 = 设置()
    if (设.开 === false) return { 跳过: true, 原因: '检查点关着' }
    if (设.命令覆盖 === false) return { 跳过: true, 原因: '命令覆盖关着（配置 检查点.命令覆盖=false）' }
    const 模式们 = 关键模式们()
    const 要全量 = 设.命令全量 !== false
    // 白名单空了也还要全量扫描（2027-01-03）：全量层负责「发现变化」，不靠白名单撑着。
    // 两样都关才是真的不覆盖。
    if (模式们.length === 0 && !要全量) return { 跳过: true, 原因: '没有配关键文件清单' }
    const 环境 = 参数.环境 ?? null
    const 根集合们 = [...new Set([...根们, ...根集合(环境)])]
    // 库目录要先备好：存对象要往 .检查点\\tmp 里落临时文件，目录后建就拷不进去。
    准备()
    const 解们 = 模式解们(模式们, 根集合们)
    const 文件们 = 枚举关键文件(解们)
    const 上限 = Math.max(1, Number(设.关键文件上限) || 500)
    const 单限 = Math.max(1, Number(设.单文件上限MB) || 50) * 1024 * 1024
    const entries = []
    const skipped = []
    for (const 全 of 文件们.slice(0, 上限)) {
      if (!根集合们.some((r) => 在根内(全, r))) { skipped.push({ path: 全, reason: '不在允许范围内' }); continue }
      if (敏感名(全)) { skipped.push({ path: 全, reason: '敏感文件不存' }); continue }
      if (路径含排除目录(全, 根集合们)) { skipped.push({ path: 全, reason: '排除目录不存' }); continue }
      const 态 = 元态(全)
      if (!态.present) { skipped.push({ path: 全, reason: 态.原因 || '读不到' }); continue }
      if (态.size > 单限) { skipped.push({ path: 全, reason: '单文件超过上限' }); continue }
      try {
        const before = await 存盘内容盘(全)
        before.mtimeMs = Math.round(before.mtimeMs)
        entries.push({ path: 全, before })
      } catch (e) {
        skipped.push({ path: 全, reason: String(e?.message ?? e) })
      }
    }
    准备()
    const 档 = {
      id: '前像-' + 时标() + '-' + randomBytes(4).toString('hex'),
      at: new Date().toISOString(),
      会话号: String(参数.会话号 ?? ''),
      命令: String(参数.命令 ?? ''),
      编号: 参数.编号 ?? null,
      模式们, 根们: 根集合们, entries, skipped,
    }
    // 全量前像（2027-01-03）：整棵可写根的元数据快照，压成 gzip 落盘。
    // 只存「大小 + 改写时间」，不存内容——二十几 GB 存不下，存了也没地方放。
    let 全量 = null
    if (要全量) {
      const 起 = Date.now()
      try {
        const 根们们 = 全量根们(环境)
        const 扫 = 扫全量(根们们, Math.max(1, Number(设.全量文件上限) || 200000))
        const 表 = {}
        for (const [p, s] of 扫.表) 表[p] = [s.size, s.mtimeMs]
        const 字节 = gzipSync(Buffer.from(JSON.stringify({ 根们: 根们们, 表 }), 'utf8'))
        writeFileSync(join(路.前像(), 档.id + '.全.gz'), 字节)
        全量 = { 根们: 根们们, 文件数: 扫.数, 超: 扫.超, 毫秒: Date.now() - 起, 字节: 字节.length }
        档.全量 = { 根们: 根们们, 文件数: 扫.数, 超: 扫.超 }
      } catch (e) {
        全量 = null
        skipped.push({ path: '（全量扫描）', reason: String(e?.message ?? e) })
      }
    }
    try {
      writeFileSync(join(路.前像(), 档.id + '.json'), JSON.stringify(档), 'utf8')
    } catch (e) {
      静默(e, '检查点')
      return { 跳过: true, 原因: '前像档存不下：' + (e?.message ?? e) }
    }
    审计({ 动作: '命令前像', id: 档.id, 文件: entries.length, 跳过: skipped.length, 全量: 全量?.文件数 ?? 0, 全量毫秒: 全量?.毫秒 ?? 0, 命令: String(参数.命令 ?? '').slice(0, 80) })
    return { 档号: 档.id, 文件数: entries.length, 跳过数: skipped.length, 全量数: 全量?.文件数 ?? 0, 全量毫秒: 全量?.毫秒 ?? 0 }
  }

  /** 前像用不上了就扔掉（比如命令压根没起来）。 */
  async function 丢弃前像(档号) {
    const 号 = String(档号 ?? '')
    if (号 === '') return false
    // 全量前像（2027-01-03）跟主档一起扔——留着是白占地方。
    try { unlinkSync(join(路.前像(), 号 + '.全.gz')) } catch (e) { /* 没有就算了 */ }
    try { unlinkSync(join(路.前像(), 号 + '.json')); return true } catch (e) { 静默(e, '检查点'); return false }
  }

  /**
   * 命令后校验（2026-12-31）：命令跑完，比一遍关键文件。
   * 真变了 → 记一个 kind:'cmd' 的点（before 是命令前的内容，能退回去）。
   * 没变 → 什么都不做，不留噪音。
   */
  async function 命令后校验(参数 = {}) {
    const 设 = 设置()
    if (设.开 === false) return null
    const 号 = String(参数.档号 ?? '')
    if (号 === '') return null
    return await 串行器(async () => {
      const 档路 = join(路.前像(), 号 + '.json')
      if (!existsSync(档路)) return null      // 已经校过一遍了，或者前像丢了
      let 档
      try { 档 = JSON.parse(readFileSync(档路, 'utf8')) } catch (e) {
        静默(e, '检查点')
        try { unlinkSync(档路) } catch (e2) { 静默(e2, '检查点') }
        return null
      }
      // 先删档：同一条命令只能校一次，重入直接当没有。
      try { unlinkSync(档路) } catch (e) { 静默(e, '检查点') }
      const 根集合们 = Array.isArray(档.根们) && 档.根们.length > 0 ? 档.根们 : 根们
      const 解们 = 模式解们(档.模式们 || [], 根集合们)
      const 现在们 = 枚举关键文件(解们)
      const 前表 = new Map((档.entries || []).map((e) => [e.path, e.before]))
      const 改动 = []
      for (const 全 of 现在们) {
        const 前 = 前表.get(全)
        const 态 = 元态(全)
        if (!态.present) continue
        if (前) {
          // 先比元数据：大小和改写时间都没动，就别浪费一次哈希。
          if (Number(前.size ?? 0) === 态.size && Number(前.mtimeMs ?? -1) === 态.mtimeMs) continue
          const 现 = await 现态哈希(全)
          if (!现.present || 现.sha256 === 前.sha256) continue   // 内容其实没变（只是被摸了一下）
          改动.push({ path: 全, before: 前, after: 现, ops: 1 })
        } else {
          // 命令前没有、现在有：命令新建的文件。
          const 现 = await 现态哈希(全)
          if (!现.present) continue
          改动.push({ path: 全, before: { present: false }, after: 现, ops: 1 })
        }
      }
      // 命令前有、现在没有：被删掉的文件。
      for (const [全, 前] of 前表) {
        if (元态(全).present) continue
        改动.push({ path: 全, before: 前, after: { present: false }, ops: 1 })
      }
      // 全量差异（2027-01-03）：白名单只管那几十个文件；整根的变化靠全量扫描认出来。
      // 这一层只「发现」——白名单外的文件没存过内容，退不回去，如实说清楚。
      const 发现 = 全量差异(号, 档, 设置())
      const 已知 = new Set(改动.map((x) => x.path))
      const 发现们 = 发现.全部.filter((x) => !已知.has(x.path))
      let 清单路 = ''
      if (发现们.length > 0) {
        try {
          准备()
          清单路 = join(路.报告(), '发现-' + 号 + '.json')
          writeFileSync(清单路, JSON.stringify({ 档号: 号, 命令: String(档.命令 ?? ''), 文件们: 发现们 }, null, 2), 'utf8')
        } catch (e) { 静默(e, '检查点'); 清单路 = '' }
        审计({
          动作: '命令全量发现',
          档号: 号,
          数: 发现们.length,
          变: 发现们.filter((x) => x.类型 === '变').length,
          新: 发现们.filter((x) => x.类型 === '新').length,
          删: 发现们.filter((x) => x.类型 === '删').length,
          命令: String(档.命令 ?? '').slice(0, 80),
        })
      }
      const 命令 = String(档.命令 ?? '')
      if (改动.length === 0) {
        审计({ 动作: '命令后校验', 档号: 号, 结论: '关键文件没变', 发现: 发现们.length, 命令: 命令.slice(0, 80) })
        return {
          改动数: 0, 点号: null, 文件们: [],
          发现数: 发现们.length,
          发现们: 发现们.slice(0, 10).map((x) => x.path),
          发现清单: 清单路,
          扫描毫秒: 发现.毫秒,
        }
      }
      const 短 = 命令.replace(/\s+/g, ' ').trim().slice(0, 40)
      const 点 = await 新建点({
        kind: 'cmd', title: '命令 · ' + (短 || '未命名'), session: String(档.会话号 ?? ''), anchorSeq: null,
        source: 'cmd', trigger: '命令前像', scope: null, complete: true,
        entries: 改动, skipped: 档.skipped || [],
        extra: { 命令: 命令.slice(0, 400), 编号: 档.编号 ?? null, 退出码: 参数.退出码 ?? null, 发现数: 发现们.length, 发现清单: 清单路 },
      })
      try { await 清旧内() } catch (e) { 静默(e, '检查点') }
      审计({ 动作: '命令改动了关键文件', 档号: 号, 点号: 点.id, 文件: 改动.map((x) => x.path), 命令: 命令.slice(0, 80), 退出码: 参数.退出码 ?? null })
      try { 发事件({ kind: 'checkpoint', 动作: '建档', 点: 轻点(点), 会话号: 点.session }) } catch (e) { 静默(e, '检查点') }
      return {
        改动数: 改动.length, 点号: 点.id, 文件们: 改动.map((x) => x.path), 点: 轻点(点),
        发现数: 发现们.length,
        发现们: 发现们.slice(0, 10).map((x) => x.path),
        发现清单: 清单路,
        扫描毫秒: 发现.毫秒,
      }
    })
  }

  // ── 关键文件清单：试算与改写（2026-12-31）────────────────────────
  /**
   * 试算（2026-12-31）：给一条（或一组）图样，算它现在认到哪些文件。
   * 白名单最大的坑是写错了还默默不保护——所以加一条之前，先让它说说自己认到几个。
   */
  async function 试算关键(参数 = {}) {
    const 模式们 = Array.isArray(参数.模式们) ? 参数.模式们.filter((x) => typeof x === 'string' && x.trim() !== '') : []
    const 根集合们 = [...new Set([...根们, ...根集合(参数.环境 ?? null)])]
    const 出 = []
    for (const 原 of 模式们) {
      const 解们 = 模式解们([原], 根集合们)
      const 命中 = 解们.length > 0 ? 枚举关键文件(解们) : []
      出.push({
        图样: String(原),
        命中数: 命中.length,
        样例: 命中.slice(0, 6),
        解到: 解们.length > 0 ? 解们[0].枚根 : '',
        有解: 解们.length > 0,
      })
    }
    return 出
  }
  /** 校清单：一堆图样，干净、有限、不重复。 */
  function 校清单(们) {
    const 出 = []
    const 跳过 = []
    for (const 原 of (Array.isArray(们) ? 们 : [])) {
      if (typeof 原 !== 'string') { 跳过.push({ 图样: String(原), 原因: '不是文字' }); continue }
      const s = 原.trim()
      if (s === '') continue
      if (s.length > 200) { 跳过.push({ 图样: s.slice(0, 40) + '…', 原因: '太长' }); continue }
      if (s.includes('\0')) { 跳过.push({ 图样: s, 原因: '含非法字符' }); continue }
      if (出.includes(s)) continue
      出.push(s)
      if (出.length >= 100) { 跳过.push({ 图样: '…', 原因: '清单最多 100 条' }); break }
    }
    return { 清单: 出, 跳过 }
  }
  /**
   * 改清单（2026-12-31）：写配置 + 回一份试算。
   * 写配置.json 这件事归宿主（文件在宿主手里），核心只管校、算、传话。
   * 注意：谁调用这个函数，谁就得先拿到用户的批准——这里不设闸，
   * 闸在守门/审批那一层（模型那条路见 插件/检查点 的 checkpoint_protect）。
   */
  async function 改清单(参数 = {}) {
    const { 清单, 跳过 } = 校清单(参数.清单)
    if (typeof 当前依赖.改配置 !== 'function') throw new Error('这个环境不支持改清单（配置不在宿主手里）')
    const 保存 = 当前依赖.改配置({ 关键文件: 清单 })
    审计({ 动作: '改关键文件清单', 条数: 清单.length, 清单 })
    const 试算 = await 试算关键({ 模式们: 清单, 环境: 参数.环境 })
    try { 发事件({ kind: 'checkpoint', 动作: '改清单', 清单, 试算 }) } catch (e) { 静默(e, '检查点') }
    return { 清单, 试算, 跳过, 保存: 保存 ?? null }
  }

  async function 手动打点(参数 = {}) {
    return await 串行器(async () => {
      const 设 = 设置()
      准备()
      const 路径们 = Array.isArray(参数.路径们) ? 参数.路径们 : []
      if (路径们.length === 0) throw new Error('检查点打点至少要一个路径')
      const 名称 = String(参数.名称 ?? '').trim()
      const 来源 = String(参数.来源 ?? 'tool')
      let complete = true
      const entries = []
      const skipped = []
      const 已加 = new Set()
      const 目录们 = []
      const 单限 = Math.max(1, Number(设.单文件上限MB) || 50) * 1024 * 1024
      const 总限 = Math.max(1, Number(设.总上限MB) || 2048) * 1024 * 1024
      let 已量 = 0
      const 添一个 = async (全) => {
        if (已加.has(小写(全))) return true
        let st
        try { st = lstatSync(全) } catch (e) {
          skipped.push({ path: 全, reason: '不存在' }); complete = false; return false
        }
        if (st.isSymbolicLink()) { skipped.push({ path: 全, reason: '符号链接不存' }); complete = false; return false }
        if (!st.isFile()) { skipped.push({ path: 全, reason: '不是普通文件' }); complete = false; return false }
        if (敏感名(全)) { skipped.push({ path: 全, reason: '敏感文件不存' }); complete = false; return false }
        if (st.size > 单限) { skipped.push({ path: 全, reason: '单文件超过上限' }); complete = false; return false }
        if (已量 + st.size > 总限) { skipped.push({ path: 全, reason: '超过检查点总上限' }); complete = false; return false }
        try {
          const before = await 存盘内容盘(全)
          before.mtimeMs = Math.round(before.mtimeMs)
          entries.push({ path: 全, before, ops: 0 })
          已加.add(小写(全)); 已量 += st.size
          return true
        } catch (e) {
          skipped.push({ path: 全, reason: String(e?.message ?? e) }); complete = false; return false
        }
      }
      const 走目录 = async (根) => {
        const 上限 = Math.max(1, Number(设.目录文件上限) || 5000)
        let 止 = false
        const 递归 = async (d) => {
          if (止) return
          let 项
          try { 项 = readdirSync(d, { withFileTypes: true }) } catch (e) { skipped.push({ path: d, reason: '目录读不了：' + (e?.message ?? e) }); complete = false; return }
          项.sort((a, b) => a.name.localeCompare(b.name))
          for (const it of 项) {
            if (止) return
            const 全 = join(d, it.name)
            if (it.isSymbolicLink()) { skipped.push({ path: 全, reason: '符号链接不存' }); complete = false; continue }
            if (it.isDirectory()) {
              if (是排除目录(it.name)) continue
              await 递归(全)
              continue
            }
            if (entries.length >= 上限) {
              止 = true
              skipped.push({ path: 根, reason: '目录内文件超过上限' }); complete = false; return
            }
            if (!it.isFile()) { skipped.push({ path: 全, reason: '不是普通文件' }); complete = false; continue }
            await 添一个(全)
          }
        }
        await 递归(根)
      }
      for (const 原 of 路径们) {
        const 全 = 校验可存路径(原, true)
        let st
        try { st = lstatSync(全) } catch (e) { skipped.push({ path: 全, reason: '不存在' }); complete = false; continue }
        if (st.isSymbolicLink()) { skipped.push({ path: 全, reason: '符号链接不存' }); complete = false; continue }
        if (st.isDirectory()) {
          目录们.push(全)
          await 走目录(全)
        } else await 添一个(全)
      }
      if (entries.length === 0) {
        const 因 = skipped.length ? '（' + skipped.slice(0, 4).map((x) => `${basename(x.path)}:${x.reason}`).join('，') + '）' : ''
        throw new Error('没有可保存的普通文件' + 因)
      }
      const scope = 目录们.length === 0 ? null : (目录们.length === 1 ? { type: 'dir', root: 目录们[0] } : { type: 'dirs', roots: 目录们 })
      const 点 = await 新建点({
        kind: 'manual', title: 名称 || `手动 · ${时戳()}`, session: String(参数.会话号 ?? ''), anchorSeq: 参数.锚seq ?? null,
        source: 来源, trigger: '手动打点', scope, complete, entries, skipped,
      })
      try { await 清旧内() } catch (e) { 静默(e, '检查点') }
      try { 发事件({ kind: 'checkpoint', 动作: '建档', 点: 轻点(点), 会话号: 点.session }) } catch (e) { 静默(e, '检查点') }
      return 点
    })
  }

  async function 列点() {
    const 全部 = await 读全部点()
    return 全部.sort((a, b) => Number(b.seq) - Number(a.seq)).map((p) => ({ ...p, fileCount: p.summary?.fileCount ?? (p.entries?.length ?? 0), totalBytes: p.summary?.totalBytes ?? 0 }))
  }
  async function 取点(id) { return await 读点(id) }
  async function 清旧() { return await 串行器(async () => await 清旧内()) }

  function 范围根们(点) {
    const sc = 点.scope
    if (!sc) return []
    if (sc.type === 'dir' && typeof sc.root === 'string') return [resolve(sc.root)]
    if (sc.type === 'dirs' && Array.isArray(sc.roots)) return sc.roots.filter((x) => typeof x === 'string').map(resolve)
    return []
  }
  function 遍历当前普通文件(根) {
    const 出 = []
    const 递归 = (d) => {
      let 项
      try { 项 = readdirSync(d, { withFileTypes: true }) } catch (e) { return }
      for (const it of 项) {
        const 全 = join(d, it.name)
        if (it.isSymbolicLink()) continue
        if (it.isDirectory()) { if (是排除目录(it.name)) continue; 递归(全); continue }
        if (it.isFile()) 出.push(全)
      }
    }
    递归(根)
    return 出
  }

  async function 预览退(id, 选项 = {}) {
    return await 串行器(async () => {
      const 强制 = 选项.强制外部覆盖 === true || 选项.强制 === true ||
        (选项.强制外部覆盖 === undefined && 选项.强制 === undefined && 设置().强制覆盖外部改动默认 === true)
      const 点 = await 读点(id)
      const 目标 = new Map()
      const 最后 = new Map()
      if (点.kind === 'auto') {
        const 全部 = await 读全部点()
        // 2026-12-31：自动点链只串同一个会话的。点的 seq 是检查点库内全局递增的，
        // 库共享时（多会话各自账本、同一工作篮）不按会话限会把别的会话的改动也拉进来。
        const 同会话 = (p) => 点.session === '' || p.session === 点.session
        const 后 = 全部.filter((p) => p.kind === 'auto' && Number(p.seq) >= Number(点.seq) && 同会话(p)).sort((a, b) => Number(a.seq) - Number(b.seq))
        for (const q of 后) for (const e of (q.entries || [])) {
          if (!目标.has(e.path)) 目标.set(e.path, e.before)
          最后.set(e.path, e.after)
        }
      } else {
        for (const e of (点.entries || [])) {
          目标.set(e.path, e.before)
          // 命令点（kind:'cmd'，2026-12-31）：拿命令跑完那一刻的状态当「最新」，
          // 命令之后又被改过的文件就算外部改动，默认不覆盖。
          if (点.kind === 'cmd' && e.after) 最后.set(e.path, e.after)
          else 最后.delete(e.path)
        }
      }
      const 范围新 = new Set()
      const 跳过 = []
      for (const r of 范围根们(点)) {
        for (const p of 遍历当前普通文件(r)) {
          if (目标.has(p)) continue
          if (敏感名(p)) continue
          目标.set(p, { present: false }); 最后.delete(p); 范围新.add(p)
        }
      }
      const actions = []
      let 外部 = false
      for (const [全, 目标态] of [...目标.entries()].sort((a, b) => a[0].localeCompare(b[0]))) {
        let 现
        try { 现 = await 现态哈希(全) } catch (e) { 跳过.push({ path: 全, reason: '现在读不了：' + (e?.message ?? e) }); continue }
        if (现.原因) { 跳过.push({ path: 全, reason: 现.原因 }); continue }
        let 被外改 = false
        if (点.kind === 'auto' || 点.kind === 'cmd') {
          const 记 = 最后.get(全)
          if (记 && !同态(现, 记)) { 被外改 = true; 外部 = true }
        }
        if (被外改 && !强制) { 跳过.push({ path: 全, reason: 'external_changed' }); continue }
        if (!父目录安全(全)) { 跳过.push({ path: 全, reason: '父目录不可安全写入' }); continue }
        if (目标态.present) {
          if (!(await 对象完好(目标态))) { 跳过.push({ path: 全, reason: '备份对象缺失或损坏' }); continue }
        }
        let action
        let 动作态 = null
        if (目标态.present && 现.present && 现.sha256 === 目标态.sha256) action = 'noop'
        else if (目标态.present) action = 'restore'
        else if (现.present) action = 'delete'
        else action = 'noop'
        动作态 = 现
        actions.push({ path: 全, action, current: 动作态, target: 目标态.present ? 目标态 : null, externalChanged: 被外改 })
      }
      const counts = { restore: 0, delete: 0, noop: 0 }
      for (const a of actions) counts[a.action] += 1
      const 可动 = actions.some((a) => a.action === 'restore' || a.action === 'delete')
      let token = null
      if (可动) {
        token = randomBytes(18).toString('hex')
        令牌表.set(token, { pointId: 点.id, kind: 点.kind, 强制, actions: actions.filter((a) => a.action !== 'noop').map((a) => ({ path: a.path, action: a.action, current: a.current, target: a.target })), createdAt: Date.now(), expiresAt: Date.now() + 5 * 60 * 1000 })
        for (const [k, v] of 令牌表) if (v.expiresAt <= Date.now()) 令牌表.delete(k)
      }
      const 语义 = 点.kind === 'auto' ? '撤销这一轮及之后由文件工具产生的改动' :
        (点.kind === 'safety' ? '回到退回前保护时的内容' :
          (点.kind === 'cmd' ? '把这条命令改过的文件恢复成命令跑之前的样子；命令新建的文件会删掉'
            : '把下面这些文件恢复为打点时的内容；当时不存在、后来新建的也会删掉'))
      return {
        ok: true, pointId: 点.id, kind: 点.kind, token, actions, counts, externalChanged: 外部,
        强制外部覆盖: 强制, skipped: 跳过, message: 可动 ? null : '没有需要退回的改动',
        semantics: 语义,
        point: { id: 点.id, seq: 点.seq, kind: 点.kind, title: 点.title, createdAt: 点.createdAt, session: 点.session ?? '', anchorSeq: 点.anchorSeq ?? null },
      }
    })
  }

  async function 确认退(令牌, 选项 = {}) {
    return await 串行器(async () => {
      const 票 = 令牌表.get(令牌)
      if (!票) throw 带码('conflict', '确认令牌无效、已过期或已经用过，请重新预览')
      if (票.expiresAt <= Date.now()) { 令牌表.delete(令牌); throw 带码('conflict', '确认令牌已过期，请重新预览') }
      if (选项.同意 === false) { 令牌表.delete(令牌); return { ok: false, cancelled: true, 同意: false } }
      if (票.强制 && 选项.强制 !== true) throw 带码('conflict', '这次预览带强制外部覆盖，确认时也要明确强制')
      const 来源 = 选项.来源 ?? 'ui'
      const 会话号 = String(选项.会话号 ?? '')
      令牌表.delete(令牌)
      // 确认前复核：令牌里每个动作都和此刻磁盘一致，有一个变就全部不做。
      for (const a of 票.actions) {
        let 现
        try { 现 = await 现态哈希(a.path) } catch (e) { 现 = { present: false, 原因: '读取失败' } }
        if (现.原因 || !同态(现, a.current)) throw 带码('conflict', '预览之后文件又变了，请重新预览：' + basename(a.path))
        if (a.action === 'restore' && (!a.target?.present || !(await 对象完好(a.target)))) throw new Error('备份对象缺失或损坏：' + basename(a.path))
      }
      const 要动 = 票.actions.filter((a) => a.action === 'restore' || a.action === 'delete')
      if (要动.length === 0) return { ok: true, restored: 0, deleted: 0, noop: 0, safetyId: null, pointId: 票.pointId }
      // 先留一份退前自保点；它失败就不动任何文件。
      const 安entries = []
      for (const a of 要动) {
        const before = a.current
        if (before?.present) {
          // 预览时只在库里找过现态哈希；用户改过的/手动新放进来的文件未必已有对象。
          // 自保点必须在动磁盘前把“此刻的内容”真正落成对象，不能要求它此前就存在。
          let 存态 = before
          if (!(await 对象完好(before))) {
            try {
              存态 = await 存盘内容盘(a.path)
            } catch (e) {
              throw new Error('退前自保内容存不下来，已中止：' + basename(a.path) + '（' + (e?.message ?? e) + '）')
            }
            if (!存态?.present || 存态.sha256 !== before.sha256 || 存态.size !== before.size) {
              throw 带码('conflict', '预览之后文件又变了，已中止：' + basename(a.path))
            }
          }
          安entries.push({ path: a.path, before: 存态, ops: 0 })
        } else {
          // 此刻文件不存在：自保点记成“原本没有”，退回自保点时才会把它删掉。
          安entries.push({ path: a.path, before: { present: false }, ops: 0 })
        }
      }
      const 始 = Date.now()
      const 安全 = await 新建点({
        kind: 'safety', title: '退回前保护 · ' + 时戳(), session: 会话号, anchorSeq: null,
        source: 'system', trigger: '退回前自保', scope: null, complete: true, entries: 安entries, skipped: [],
        extra: { restoreOf: 票.pointId },
      })
      let restored = 0
      let deleted = 0
      let unchanged = 票.actions.length - 要动.length
      const failures = []
      const warnings = []
      const 贴低标签 = (全) => {
        if (!根们.some((r) => 在根内(全, 工作篮))) return
        try { execFileSync('icacls', [全, '/setintegritylevel', 'L'], { windowsHide: true, stdio: 'ignore' }) }
        catch (e) {
          warnings.push(`${basename(全)}：低完整性标签没贴上（内容已恢复）`)
          审计({ 动作: '贴标签失败', path: 全, error: String(e?.message ?? e) })
        }
      }
      const 写回一个 = (a) => {
        const 目 = dirname(a.path)
        mkdirSync(目, { recursive: true })
        // 同目录临时文件：rename 才是一次原子替换，跨卷/跨目录(workbasket tmp) 都可能失败。
        const 临 = join(目, '.' + basename(a.path) + '.检查点-' + randomBytes(8).toString('hex') + '.tmp')
        try {
          copyFileSync(对象路(a.target.sha256), 临)
          try { renameSync(临, a.path) } catch (e) {
            if (!['EPERM', 'EACCES', 'EEXIST'].includes(e?.code)) throw e
            try { chmodSync(a.path, 0o666) } catch (e2) { 静默(e2, '检查点') }
            try { renameSync(临, a.path) } catch (e2) {
              if (!['EPERM', 'EACCES', 'EEXIST'].includes(e2?.code)) throw e2
              try { unlinkSync(a.path) } catch (e3) { if (e3?.code !== 'ENOENT') throw e2 }
              renameSync(临, a.path)
            }
          }
          贴低标签(a.path)
        } catch (e) {
          try { if (existsSync(临)) unlinkSync(临) } catch (e2) { 静默(e2, '检查点') }
          throw e
        }
      }
      for (const a of 要动) {
        if (a.action === 'restore') {
          try { 写回一个(a); restored += 1 } catch (e) { failures.push({ path: a.path, action: 'restore', error: String(e?.message ?? e) }) }
        } else if (a.action === 'delete') {
          try { unlinkSync(a.path); deleted += 1 } catch (e) {
            if (e?.code === 'ENOENT') unchanged += 1
            else failures.push({ path: a.path, action: 'delete', error: String(e?.message ?? e) })
          }
        }
      }
      const ok = failures.length === 0
      const message = ok
        ? `已退回：恢复 ${restored} 个、删除 ${deleted} 个（退前保护点 ${安全.id}）`
        : `退回未全部完成：恢复 ${restored} 个、删除 ${deleted} 个、失败 ${failures.length} 个（退前保护点 ${安全.id}）`
      const 结 = { ok, restored, deleted, unchanged, noop: unchanged, failures, warnings, safetyId: 安全.id, pointId: 票.pointId, message }
      审计({ 动作: ok ? '退回' : '退回部分失败', 来源, pointId: 票.pointId, safetyId: 安全.id, restored, deleted, unchanged, failures, warnings, durationMs: Date.now() - 始 })
       try { await 清旧内() } catch (e) { 静默(e, '检查点') }
      try { 发事件({ kind: 'checkpoint', 动作: '退回', 点: 轻点(票.pointId ? await 读点(票.pointId) : 安全), 安全点: 轻点(安全), 会话号, restored, deleted }) } catch (e) { 静默(e, '检查点') }
      return 结
    })
  }

  function 答询问(令牌, 同意) {
    const w = 询问表.get(令牌)
    if (!w) return false
    询问表.delete(令牌)
    try { clearTimeout(w.timer) } catch (e) { 静默(e, '检查点') }
    w.好(同意 === true)
    return true
  }
  function 问UI(令牌, 摘要) {
    const 秒 = Math.max(5, Number(设置().确认等待秒) || 120)
    if (typeof 当前依赖.请求确认 === 'function') {
      return Promise.resolve(当前依赖.请求确认({ 令牌, ...摘要 })).then((v) => v === true || v?.同意 === true)
    }
    let 有听众 = false
    try { 有听众 = typeof 当前依赖.有听众 === 'function' && 当前依赖.有听众() === true } catch (e) { 静默(e, '检查点') }
    if (!有听众) return Promise.resolve(false)
    return new Promise((好) => {
      const timer = setTimeout(() => { 询问表.delete(令牌); try { 发事件({ kind: 'checkpoint询问', 令牌, 过期: true }) } catch (e) { 静默(e, '检查点') }; 好(false) }, 秒 * 1000)
      询问表.set(令牌, { 好, timer })
      // kind 是 SSE 事件种类，不能被检查点自己的 kind（auto/manual/safety）盖掉。
      try { 发事件({ ...摘要, kind: 'checkpoint询问', 令牌, 等待秒: 秒 }) } catch (e) { 询问表.delete(令牌); clearTimeout(timer); 好(false) }
    })
  }
  async function 检查点工具退(参数 = {}, 上下文 = {}) {
    const id = String(参数?.id ?? '')
    if (id === '') return '要退回哪个检查点？把 id 填上。'
    let 预
    try { 预 = await 预览退(id, { 强制外部覆盖: false }) } catch (e) { return '不能退：' + (e?.message ?? e) }
    if (!预.token) return 预.message || '没有需要退回的改动。'
    const 摘 = {
      来源: 'tool', 会话号: 上下文?.会话号 ?? 上下文?.会话 ?? '', pointId: 预.pointId, 点类: 预.kind,
      actions: 预.actions, counts: 预.counts, externalChanged: 预.externalChanged,
    }
    let 同意 = false
    try { 同意 = await 问UI(预.token, 摘) } catch (e) { 同意 = false }
    if (!同意) {
      try { await 确认退(预.token, { 同意: false, 来源: 'tool' }) } catch (e) { 静默(e, '检查点') }
      return '没有退回：用户没同意，或者确认框不在了。文件一点没动。'
    }
    try {
      const r = await 确认退(预.token, { 同意: true, 强制: false, 来源: 'tool', 会话号: 摘.会话号 })
      return r.message || `已退回 ${预.pointId}（退前自保点 ${r.safetyId}）。`
    } catch (e) { return '退回失败：' + (e?.message ?? e) }
  }

  async function 看状态() {
    const 全部 = await 读全部点()
    return {
      开: 设置().开 !== false, 工作篮, 库目录: 库(), 点数: 全部.length,
      对象字节: 对象总字节(), 配置: 设置(),
      命令覆盖: 设置().命令覆盖 !== false,
      关键文件: 关键模式们(),
      点数明细: {
        auto: 全部.filter((p) => p.kind === 'auto').length,
        manual: 全部.filter((p) => p.kind === 'manual').length,
        safety: 全部.filter((p) => p.kind === 'safety').length,
        cmd: 全部.filter((p) => p.kind === 'cmd').length,
      },
    }
  }
  /**
   * 运行时改依赖（配置/根）。
   * 2026-12-31：全仓没有调用方，但**保留**——它不是死代码，是留给「配置改了要立刻生效」
   * 的那一步的接口。保留的理由：根校验已经不靠实例的根快照了（见 根集合()），
   * 所以运行时改根**不会**让新前像漏收或误收；它现在只影响「哪些路径算在允许范围内」
   * 这个边界，改不改都不影响安全网本身的正确性。
   * 真要用的时候记得：改完要重新 造检查点()，否则实例里的 根们 还是旧的。
   */
  function 改依赖(新) {
    当前依赖 = { ...当前依赖, ...(新 || {}) }
    if (新 && '配置' in 新) 配置源 = 新.配置
    if (新 && ('允许根' in 新 || '允许根们' in 新 || '可写根们' in 新)) {
      根们 = [工作篮]
      for (const x of [当前依赖.允许根, ...(Array.isArray(当前依赖.允许根们) ? 当前依赖.允许根们 : []), ...(Array.isArray(当前依赖.可写根们) ? 当前依赖.可写根们 : [])]) {
        if (typeof x === 'string' && x.trim() !== '') 根们.push(resolve(x))
      }
      根们 = [...new Set(根们)]
    }
  }
  return {
    自动前像, 自动记后, 收尾轮, 手动打点, 列点, 取点, 预览退, 确认退, 检查点工具退, 答检查点询问: 答询问, 清旧, 看状态, 看配置: 配置对象, 改依赖,
    命令前像, 命令后校验, 丢弃前像, 试算关键, 改清单,
  }
}

let 当前实例 = null
export function 设检查点依赖(依赖 = {}) {
  当前实例 = 造检查点(依赖)
  return 当前实例
}
export function 取检查点实例() { return 当前实例 }
/**
 * 取这次调用该用的检查点实例（2026-12-31）。
 * 优先用上下文里那一份（每根一份），没有就用宿主那一份。
 * 把「实例从哪来」从「硬读模块级单例」改成「走上下文」——
 * 将来多会话各自一份检查点时，只要在各自的 ctx / 工具服务上挂 检查点 就行，调用方不用再改。
 */
export function 取实例(上下文) { return 上下文?.检查点 ?? 当前实例 }
function 实例() {
  if (!当前实例) throw new Error('检查点还没初始化')
  return 当前实例
}
export async function 自动前像(...args) { return 当前实例 ? 当前实例.自动前像(...args) : null }
export async function 自动记后(...args) { return 当前实例 ? 当前实例.自动记后(...args) : null }
// 命令覆盖（2026-12-31）：前像留档 + 跑完比对，模块级出口跟其他函数一个路子。
export async function 命令前像(...args) { return 当前实例 ? 当前实例.命令前像(...args) : null }
export async function 命令后校验(...args) { return 当前实例 ? 当前实例.命令后校验(...args) : null }
export async function 丢弃前像(...args) { return 当前实例 ? 当前实例.丢弃前像(...args) : false }
// 关键文件清单（2026-12-31）：试算与改写。
export async function 试算关键(...args) { return 实例().试算关键(...args) }
export async function 改清单(...args) { return 实例().改清单(...args) }
export async function 收尾轮(...args) { return 当前实例 ? 当前实例.收尾轮(...args) : null }
export async function 手动打点(...args) { return 实例().手动打点(...args) }
export async function 列点(...args) { return 实例().列点(...args) }
export async function 取点(...args) { return 实例().取点(...args) }
export async function 预览退(...args) { return 实例().预览退(...args) }
export async function 确认退(...args) { return 实例().确认退(...args) }
export async function 检查点工具退(...args) { return 实例().检查点工具退(...args) }
export function 答检查点询问(...args) { return 当前实例 ? 当前实例.答检查点询问(...args) : false }
export async function 清旧(...args) { return 实例().清旧(...args) }
export async function 看状态(...args) { return 实例().看状态(...args) }
