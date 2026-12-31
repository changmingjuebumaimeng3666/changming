// 检查点（2026-12-27）
// 文件级安全网：保存/退回「被代理改过或手动圈定」的文件内容。
// 不是备份、不是事务、不是影子 Git；只管文件内容，不管命令副作用、网络和外部改命。
import {
  existsSync, mkdirSync, readdirSync, lstatSync, statSync, readFileSync, writeFileSync,
  appendFileSync, renameSync, unlinkSync, copyFileSync, chmodSync, rmSync,
} from 'node:fs'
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
function 通配正则(图样) {
  return new RegExp('^' + String(图样).replace(/[.+^${}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*') + '$', 'i')
}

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
    }
    return 出
  }
  const 库 = () => join(工作篮, '.检查点')
  const 路 = {
    库: 库, 对象: () => join(库(), 'objects'), 点: () => join(库(), 'points'), 临时: () => join(库(), 'tmp'), 审计: () => join(库(), 'audit.jsonl'),
  }
  function 准备() {
    for (const d of [路.库(), 路.对象(), 路.点(), 路.临时()]) mkdirSync(d, { recursive: true })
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
  async function 存盘内容字(内容, 路径) {
    const buf = Buffer.isBuffer(内容) ? 内容 : Buffer.from(String(内容), 'utf8')
    const 限 = Math.max(1, Number(设置().单文件上限MB) || 50) * 1024 * 1024
    if (buf.length > 限) throw new Error(`文件超过检查点单文件上限（${Math.round(限 / 1048576)}MB），没有写入：${路径}`)
    const sha = createHash('sha256').update(buf).digest('hex')
    if (!对象在(sha)) {
      存对象验证(buf.length)
      const 临 = join(路.临时(), 'obj-' + randomBytes(8).toString('hex'))
      writeFileSync(临, buf)
      存好一个对象(sha, 临)
    }
    let mtimeMs = Date.now()
    try { mtimeMs = Math.round(statSync(路径).mtimeMs) } catch (e) { 静默(e, '检查点') }
    return { present: true, sha256: sha, size: buf.length, mtimeMs }
  }
  function 敏感名(全) {
    const b = basename(全)
    return (设置().敏感文件名 || []).some((图) => 通配正则(图).test(b))
  }
  function 是排除目录(名) {
    return (设置().排除目录 || []).some((x) => String(x).toLowerCase() === String(名).toLowerCase())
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
    if (!existsSync(全)) throw new Error('找不到这个检查点：' + id)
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
    const 要删 = new Set()
    const 按份 = [...全部].sort((a, b) => Number(b.seq) - Number(a.seq))
    for (let i = 份数; i < 按份.length; i += 1) 要删.add(按份[i].id)
    const 线 = Date.now() - 天数 * 86400000
    for (const p of 全部) if (Date.parse(p.createdAt) < 线) 要删.add(p.id)
    if (最早自动) 要删.delete(最早自动.id)
    if (最新安全) 要删.delete(最新安全.id)
    const 留 = 全部.filter((p) => !要删.has(p.id))
    for (const p of 全部) if (要删.has(p.id)) await 删点(p)
    const 引用 = new Set()
    for (const p of 留) for (const e of (p.entries || [])) {
      for (const 态 of [e.before, e.after]) if (态?.present && 态.sha256) 引用.add(态.sha256)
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
    const { 会话号, 锚seq, 路径, 操作 = 'write', 内容 } = 参数
    if (!仍有效(会话号, 锚seq)) return null
    if (typeof 路径 !== 'string' || 路径.trim() === '') return null
    const 全 = resolve(路径)
    // 2026-12-31：自动前像也走跟手动打点一样的根校验。写工具已经被守门和挡宪法拦过一遍，
    // 这里再核一次是纵深防御——自动前像 是导出的，插件直接调也能把允许范围外的文件存进库。
    if (!根们.some((r) => 在根内(全, r))) throw new Error('路径不在允许范围内：' + 路径)
    if (basename(全).toLowerCase() === '宪法.md') throw new Error('宪法不进检查点')
    return await 串行器(async () => {
      准备()
      const s = 自动态取(会话号, 锚seq)
      if (s.entries.has(全)) return { key: 自动键(会话号, 锚seq), path: 全, 已记: true }
      if (s.pending.has(全)) return { key: 自动键(会话号, 锚seq), path: 全, 待写: true }
      const p = (v) => s.pending.set(全, v)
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
        before = 内容 !== undefined ? await 存盘内容字(内容, 全) : await 存盘内容盘(全)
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
        const 后 = 全部.filter((p) => p.kind === 'auto' && Number(p.seq) >= Number(点.seq)).sort((a, b) => Number(a.seq) - Number(b.seq))
        for (const q of 后) for (const e of (q.entries || [])) {
          if (!目标.has(e.path)) 目标.set(e.path, e.before)
          最后.set(e.path, e.after)
        }
      } else {
        for (const e of (点.entries || [])) { 目标.set(e.path, e.before); 最后.delete(e.path) }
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
        if (点.kind === 'auto') {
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
        (点.kind === 'safety' ? '回到退回前保护时的内容' : '把下面这些文件恢复为打点时的内容；当时不存在、后来新建的也会删掉')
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
      if (!票) throw new Error('确认令牌无效、已过期或已经用过，请重新预览')
      if (票.expiresAt <= Date.now()) { 令牌表.delete(令牌); throw new Error('确认令牌已过期，请重新预览') }
      if (选项.同意 === false) { 令牌表.delete(令牌); return { ok: false, cancelled: true, 同意: false } }
      if (票.强制 && 选项.强制 !== true) throw new Error('这次预览带强制外部覆盖，确认时也要明确强制')
      const 来源 = 选项.来源 ?? 'ui'
      const 会话号 = String(选项.会话号 ?? '')
      令牌表.delete(令牌)
      // 确认前复核：令牌里每个动作都和此刻磁盘一致，有一个变就全部不做。
      for (const a of 票.actions) {
        let 现
        try { 现 = await 现态哈希(a.path) } catch (e) { 现 = { present: false, 原因: '读取失败' } }
        if (现.原因 || !同态(现, a.current)) throw new Error('预览之后文件又变了，请重新预览：' + basename(a.path))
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
              throw new Error('预览之后文件又变了，已中止：' + basename(a.path))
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
      点数明细: { auto: 全部.filter((p) => p.kind === 'auto').length, manual: 全部.filter((p) => p.kind === 'manual').length, safety: 全部.filter((p) => p.kind === 'safety').length },
    }
  }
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
  }
}

let 当前实例 = null
export function 设检查点依赖(依赖 = {}) {
  当前实例 = 造检查点(依赖)
  return 当前实例
}
export function 取检查点实例() { return 当前实例 }
function 实例() {
  if (!当前实例) throw new Error('检查点还没初始化')
  return 当前实例
}
export async function 自动前像(...args) { return 当前实例 ? 当前实例.自动前像(...args) : null }
export async function 自动记后(...args) { return 当前实例 ? 当前实例.自动记后(...args) : null }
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
