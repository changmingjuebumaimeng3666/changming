// 宿主 · 路由 · 内容（2026-12-04）
// 列目录、看文件、收拖进来的东西、把文档转成文字。只碰文件与插件服务，不碰对话。
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync, mkdirSync, unlinkSync, createWriteStream, createReadStream, realpathSync } from 'node:fs'
import { resolve, join, sep, dirname, relative, basename } from 'node:path'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import { 在根内 } from '../../../程序/核心/路径范围.js'
import { 静默 } from '../../../程序/核心/日志.js'

// M1（2026-12-25）：产物类文件的类型表。/artifact 报类型，/file 按表流出去（带 Range，音视频能拖进度）。
const 图类 = /\.(png|jpe?g|gif|webp|bmp)$/
const 音类 = /\.(mp3|wav|ogg)$/
const 视类 = /\.(mp4|webm)$/
const 老办公类 = /\.(doc|xls|ppt)$/
const 二进制类 = /\.(zip|rar|7z|tar|gz|exe|dll|msi|apk|iso|bin|class|jar|psd|ai)$/
// 允许根内只放行这些后缀给 /file；文本类（.env、配置、钥匙）不在里面
const 流类 = /\.(png|jpe?g|gif|webp|bmp|pdf|docx|xlsx|pptx|mp4|webm|mp3|wav|ogg)$/i
const 型表 = {
  png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', bmp: 'image/bmp',
  pdf: 'application/pdf',
  docx: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xlsx: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  pptx: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
  mp4: 'video/mp4', webm: 'video/webm', mp3: 'audio/mpeg', wav: 'audio/wav', ogg: 'audio/ogg',
}
const 取尾 = (名) => String(名).toLowerCase().match(/\.([a-z0-9]+)$/)?.[1] ?? ''

// M4（2026-12-25）：审查页签的数据来源。只跑 git 只读命令（diff / rev-parse / ls-files），不过 shell。
const 跑命令 = promisify(execFile)

async function 跑git(参, 目录) {
  try {
    const r = await 跑命令('git', ['-C', 目录, ...参], { windowsHide: true, timeout: 12000, maxBuffer: 8 * 1024 * 1024, encoding: 'utf8' })
    return { 码: 0, 出: String(r.stdout ?? ''), 错: String(r.stderr ?? '') }
  } catch (e) {
    const 码 = typeof e?.code === 'number' ? e.code : -1
    return { 码, 出: String(e?.stdout ?? ''), 错: String(e?.stderr ?? e?.message ?? e) }
  }
}

/** 数一下补丁里加了几行、减了几行（头里的 --- / +++ 不算）。 */
function 数增删(补丁) {
  let 加 = 0
  let 减 = 0
  for (const 行 of String(补丁 ?? '').split('\n')) {
    if (行.startsWith('+++') || 行.startsWith('---')) continue
    if (行.startsWith('+')) 加 += 1
    else if (行.startsWith('-')) 减 += 1
  }
  return { 加, 减 }
}

/** 新文件还没进 git（untracked），git diff 是空的；这里按「全部新增」造一份统一补丁。 */
function 造新文件补丁(相对, 文) {
  const 行们 = String(文 ?? '').split('\n')
  if (行们.length > 0 && 行们[行们.length - 1] === '') 行们.pop()
  const 头 = [
    'diff --git a/' + 相对 + ' b/' + 相对,
    'new file mode 100644',
    '--- /dev/null',
    '+++ b/' + 相对,
    '@@ -0,0 +1,' + 行们.length + ' @@',
  ]
  const 尾 = 行们.map((x) => '+' + x)
  if (行们.length > 0 && !String(文).endsWith('\n')) 尾.push('\\ No newline at end of file')
  return 头.concat(尾).join('\n') + '\n'
}

/** 两版对比时 git --no-index 的头里是绝对路径，换成干净的文件名（只动第一个 @@ 之前）。 */
function 换两版头(补丁, 旧名, 新名) {
  const 行们 = String(补丁 ?? '').split('\n')
  for (let i = 0; i < 行们.length; i += 1) {
    const l = 行们[i]
    if (l.startsWith('@@')) break
    if (l.startsWith('diff --git ')) 行们[i] = 'diff --git a/' + 旧名 + ' b/' + 新名
    else if (l.startsWith('--- ')) 行们[i] = '--- a/' + 旧名
    else if (l.startsWith('+++ ')) 行们[i] = '+++ b/' + 新名
  }
  return 行们.join('\n')
}

function 最近存在目录(起) {
  let 在 = resolve(起)
  while (!existsSync(在)) {
    const 上 = dirname(在)
    if (上 === 在) break
    在 = 上
  }
  return 在
}

export function 注册内容(表, 依赖) {
  const { 位置, 工作篮, 取根 } = 依赖

  表.登记('/list', async (req, res, url) => {
    try {
      const 根 = resolve(位置.允许根 ?? 位置.记忆根)
      let 要 = String(url?.searchParams?.get('path') ?? '').trim()
      if (要 === '') 要 = 根
      const 全 = resolve(要)
      // 2026-12-11 修（第三方审计）：原来用 startsWith 判范围，`E:\长命二号` 能混进来。统一走 在根内。
      if (!在根内(全, 根)) throw new Error('这个路径不在允许范围里')
      if (!existsSync(全)) throw new Error('找不到：' + 全)
      const 项们 = readdirSync(全, { withFileTypes: true })
        .filter((d) => !d.name.startsWith('.'))
        .map((d) => ({ 名: d.name, 目录: d.isDirectory() }))
        .sort((a, b) => (a.目录 === b.目录 ? a.名.localeCompare(b.名, 'zh') : a.目录 ? -1 : 1))
      const 上 = 全 === 根 ? '' : resolve(全, '..')
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
      res.end(JSON.stringify({ ok: true, 路径: 全, 根, 上: 在根内(上, 根) ? 上 : '', 项们: 项们.slice(0, 400) }))
    } catch (e) {
      res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })

  // 看一份文件是什么、能不能直接看（/artifact，旧名 /preview 保留作兼容）。
  // M1（2026-12-25）：种从图片/文本扩到 pdf / docx / xlsx / pptx / 音视频 / 二进制；
  // 文件本身不给文本的（pdf/office/媒体）一律由前端再去 /file 流着取。
  const 看内容 = async (req, res, url) => {
    try {
      const 要 = String(url?.searchParams?.get('path') ?? '')
      if (要 === '') throw new Error('没给路径')
      const 全 = resolve(要)
      // 2026-12-11 修（第三方审计）：这里原来完全不判范围，任意文件都能读出来。收口到允许根。
      const 根 = resolve(位置.允许根 ?? 位置.记忆根)
      if (!在根内(全, 根)) throw new Error('这个路径不在允许范围里')
      if (!existsSync(全)) throw new Error('找不到：' + 全)
      const 大小 = statSync(全).size
      const 名 = 全.split('\\').pop()
      const 尾们 = 名.toLowerCase()
      const 尾 = 取尾(名)
      const 大小限 = 300 * 1024 * 1024
      const 回 = (体) => {
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: true, 路径: 全, 名, 字节: 大小, ...体 }))
      }
      if (图类.test(尾们)) {
        if (大小 > 20 * 1024 * 1024) throw new Error('图片太大（超过 20MB），先别看')
        回({ 种: 'image' })
        return
      }
      if (尾 === 'pdf') {
        if (大小 > 大小限) throw new Error('文件太大（超过 300MB），先别看')
        回({ 种: 'pdf' })
        return
      }
      if (尾 === 'docx') {
        if (大小 > 大小限) throw new Error('文件太大（超过 300MB），先别看')
        回({ 种: 'docx' })
        return
      }
      if (尾 === 'xlsx') {
        if (大小 > 大小限) throw new Error('文件太大（超过 300MB），先别看')
        回({ 种: 'xlsx' })
        return
      }
      if (尾 === 'pptx') {
        if (大小 > 大小限) throw new Error('文件太大（超过 300MB），先别看')
        // 没装 LibreOffice：pptx 只给文字版（复用文档插件），版式不还原
        let 文本 = ''
        let 转换错误 = ''
        try {
          const 根服务 = 取根()
          const 转 = 根服务?.文档?.转文本
          const r = typeof 转 === 'function' ? 转(全) : { ok: false, 错误: '文档插件没挂上' }
          if (r && r.ok === true) 文本 = String(r.文本 ?? '')
          else 转换错误 = String(r?.错误 ?? '转不出文字')
        } catch (e) { 转换错误 = String(e?.message ?? e) }
        const 截了 = 文本.length > 200000
        回({ 种: 'pptx', 文本: 截了 ? 文本.slice(0, 200000) : 文本, 转换错误, 截了, 提示: '文字版（未装 LibreOffice，版式不还原）' })
        return
      }
      if (音类.test(尾们)) {
        if (大小 > 大小限) throw new Error('文件太大（超过 300MB），先别看')
        回({ 种: 'audio' })
        return
      }
      if (视类.test(尾们)) {
        if (大小 > 大小限) throw new Error('文件太大（超过 300MB），先别看')
        回({ 种: 'video' })
        return
      }
      if (老办公类.test(尾们)) {
        回({ 种: 'binary', 提示: '老格式 .' + 尾 + ' 浏览器里看不了，点「用系统程序打开」' })
        return
      }
      if (二进制类.test(尾们)) {
        回({ 种: 'binary', 提示: '这种文件不能直接看，点「用系统程序打开」' })
        return
      }
      if (大小 > 2 * 1024 * 1024) throw new Error('文件太大（超过 2MB），先别看')
      const 文 = readFileSync(全, 'utf8')
      const 种 = 尾们.endsWith('.md') ? 'markdown'
        : /\.html?$/.test(尾们) ? 'html'
        : 尾们.endsWith('.svg') ? 'svg'
        : (尾们.endsWith('.json') ? 'json' : 'text')
      回({ 种, 文本: 文 })
    } catch (e) {
      res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  }

  表.登记('/artifact', 看内容)
  表.登记('/preview', 看内容)

  表.登记('/file', async (req, res, url) => {
    try {
      const 要 = String(url?.searchParams?.get('path') ?? '')
      const 附件根 = join(工作篮, '附件')
      const 允许根 = resolve(位置.允许根 ?? 位置.记忆根)
      const 全 = resolve(要)
      const 小写 = 全.toLowerCase()
      // M1（2026-12-25）：附件目录照旧；允许根内只放行「可预览的二进制」（流类）。
      // 文本类（.env、配置、钥匙等）不在此列，照旧读不到。
      const 许 = 在根内(全, resolve(附件根)) || (流类.test(小写) && 在根内(全, 允许根))
      if (!许 || !existsSync(全)) {
        res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' })
        res.end('没有这个文件')
        return
      }
      const 型 = 型表[取尾(全)] ?? 'application/octet-stream'
      const 大小 = statSync(全).size
      const 头 = { 'content-type': 型, 'accept-ranges': 'bytes', 'cache-control': 'max-age=60' }
      // 音视频要能拖进度：支持单段 Range（bytes=起-止）
      const 段 = String(req?.headers?.range ?? '').trim()
      const 配 = /^bytes=(\d*)-(\d*)$/.exec(段)
      if (配 !== null && (配[1] !== '' || 配[2] !== '')) {
        let 起
        let 止
        if (配[1] === '') { 止 = 大小 - 1; 起 = Math.max(0, 大小 - Number(配[2])) }
        else { 起 = Number(配[1]); 止 = 配[2] === '' ? 大小 - 1 : Math.min(大小 - 1, Number(配[2])) }
        if (!Number.isFinite(起) || !Number.isFinite(止) || 起 > 止 || 起 >= 大小) {
          res.writeHead(416, { 'content-range': 'bytes */' + 大小 })
          res.end()
          return
        }
        res.writeHead(206, { ...头, 'content-range': 'bytes ' + 起 + '-' + 止 + '/' + 大小, 'content-length': 止 - 起 + 1 })
        createReadStream(全, { start: 起, end: 止 }).pipe(res)
        return
      }
      res.writeHead(200, { ...头, 'content-length': 大小 })
      if (req?.method === 'HEAD') { res.end(); return }
      createReadStream(全).pipe(res)
    } catch (e) {
      res.writeHead(500, { 'content-type': 'text/plain; charset=utf-8' })
      res.end(String(e?.message ?? e))
    }
  })

  表.登记('/upload', async (req, res) => {
    try {
      const 名 = decodeURIComponent(String(req.headers['x-file-name'] ?? '图.png'))
      const 存 = join(工作篮, '附件')
      mkdirSync(存, { recursive: true })
      const 安全名 = 名.replace(/[\\/:*?"<>|]/g, '_')
      const 全 = join(存, Date.now() + '-' + 安全名)
      const 是图 = /\.(png|jpe?g|gif|webp|bmp|svg)$/i.test(名)
      const 上限 = 是图 ? 12 * 1024 * 1024 : 256 * 1024 * 1024
      let 已收 = 0
      let 超了 = false
      // 2026-12-25：等文件真落盘才回响应。
      // 为什么：以前在 req 'end' 里就回了「收好了」，可写流还在缓冲里没 flush。
      // 拖进来的文件紧接着就被 /artifact 读（点一下预览），读到的是空文件——
      // 页签打开一片空白，还以为功能坏了。这里等写流的 finish，落盘了才回。
      await new Promise((好, 坏) => {
        const 写 = createWriteStream(全)
        let 完了 = false
        const 收口 = () => { if (!完了) { 完了 = true; 好() } }
        req.on('data', (b) => {
          if (超了) return
          已收 += b.length
          if (已收 > 上限) {
            超了 = true
            try { 写.destroy() } catch (e) { 静默(e, '内容') }
            try { req.destroy() } catch (e) { 静默(e, '内容') }
            收口()
            return
          }
          写.write(b)
        })
        req.on('end', () => { try { 写.end() } catch (e) { 静默(e, '内容') } })
        req.on('error', 坏)
        写.on('error', 坏)
        写.on('finish', 收口)
      })
      if (超了) {
        try { unlinkSync(全) } catch (e) { 静默(e, '内容') }
        res.writeHead(413, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, 错误: '文件太大，超过 ' + Math.round(上限 / 1024 / 1024) + 'MB' }))
        return
      }
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, 路径: 全, 名: 安全名, 字节: 已收 }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })

  表.登记('/convert', async (req, res) => {
    try {
      const 名 = decodeURIComponent(String(req.headers['x-file-name'] ?? '拖进来的'))
      const 块们 = []
      for await (const c of req) 块们.push(c)
      const 内容 = Buffer.concat(块们)
      const 存 = join(工作篮, '拖进来')
      mkdirSync(存, { recursive: true })
      const 安全名 = 名.replace(/[\\/:*?"<>|]/g, '_')
      const 全 = join(存, Date.now() + '-' + 安全名)
      writeFileSync(全, 内容)
      const 根 = 取根()
      const r = 根?.文档?.转文本 ? 根.文档.转文本(全) : { ok: false, 错误: '文档插件没挂上' }
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: r.ok, 文本: r.文本 ?? '', 错误: r.错误 ?? '', 名: 安全名, 格式: r.格式 ?? '' }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })

  // 审查页签（2026-12-25 · M4）：/diff?path=<文件>&base=HEAD 看 git 改动；
  // /diff?旧=<文件>&新=<文件> 对比两份文本。只读，不回传文件原文，只回统一补丁。
  表.登记('/diff', async (req, res, url) => {
    const 好回 = (体) => {
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' })
      res.end(JSON.stringify({ ok: true, ...体 }))
    }
    const 坏回 = (e) => {
      res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
    try {
      const 根 = resolve(位置.允许根 ?? 位置.记忆根)
      const 旧要 = String(url?.searchParams?.get('旧') ?? '').trim()
      const 新要 = String(url?.searchParams?.get('新') ?? '').trim()
      if (旧要 !== '' || 新要 !== '') {
        if (旧要 === '' || 新要 === '') throw new Error('两版对比要同时给旧文件和新文件')
        const 旧全 = resolve(旧要)
        const 新全 = resolve(新要)
        for (const 全 of [旧全, 新全]) {
          if (!在根内(全, 根)) throw new Error('这个路径不在允许范围里')
          if (!existsSync(全) || !statSync(全).isFile()) throw new Error('找不到：' + 全)
          if (statSync(全).size > 2 * 1024 * 1024) throw new Error('文件太大（超过 2MB），不好对比')
        }
        if (readFileSync(旧全).includes(0) || readFileSync(新全).includes(0)) throw new Error('只能对比文本文件')
        const r = await 跑git(['-c', 'core.quotepath=false', 'diff', '--no-index', '--no-color', '-U8', '--', 旧全, 新全], 根)
        if (r.码 !== 0 && r.码 !== 1) throw new Error(String(r.错 || 'git diff 跑不起来').replace(/^fatal:\s*/, '').trim())
        const 旧名 = basename(旧全)
        const 新名 = basename(新全)
        let 补丁 = r.码 === 1 ? 换两版头(r.出, 旧名, 新名) : ''
        const 截了 = 补丁.length > 400000
        if (截了) 补丁 = 补丁.slice(0, 400000)
        const 计 = 数增删(补丁)
        好回({ 路径: 旧全 + ' → ' + 新全, 名: 旧名 + ' → ' + 新名, 基准: '两版', 补丁, 加: 计.加, 减: 计.减, 截了 })
        return
      }
      const 路要 = String(url?.searchParams?.get('path') ?? '').trim()
      const 基准 = String(url?.searchParams?.get('base') ?? '').trim() || 'HEAD'
      let 全 = ''
      if (路要 !== '') {
        全 = resolve(路要)
        if (!在根内(全, 根)) throw new Error('这个路径不在允许范围里')
      }
      const 起目录 = 全 !== '' ? 最近存在目录(dirname(全)) : 根
      const 顶 = await 跑git(['rev-parse', '--show-toplevel'], 起目录)
      if (顶.码 !== 0 || 顶.出.trim() === '') throw new Error('这里不是 git 仓库，看不了改动')
      let 仓 = 顶.出.trim()
      // 2026-12-26：临时目录可能是 8.3 短名（RUNNER~1），git 回的是长名——先归一到真路径再算 relative
      try { 仓 = realpathSync.native(仓) } catch { /* 拿不到真路径就用原样 */ }
      let 引用们 = []
      if (基准 === '工作区') 引用们 = []
      else if (基准 === '暂存') 引用们 = ['--cached']
      else if (基准 === 'HEAD' || 基准 === '全部') 引用们 = ['HEAD']
      else {
        if (!/^[A-Za-z0-9_][A-Za-z0-9._~^@{}\-\/]{0,100}$/.test(基准)) throw new Error('基准写得不对：' + 基准)
        引用们 = [基准]
      }
      const 参 = ['-c', 'core.quotepath=false', 'diff', '--no-color', '-U8', ...引用们]
      let 相对 = ''
      if (全 !== '') {
        let 全比 = 全
        try { 全比 = realpathSync.native(全) } catch {
          // 文件不在（被删 / 还没落盘）时退一步只把所在目录归一
          try { 全比 = join(realpathSync.native(dirname(全)), basename(全)) } catch { /* 用原样 */ }
        }
        相对 = relative(仓, 全比).replace(/\\/g, '/')
        if (相对 === '' || 相对.startsWith('..')) throw new Error('这个文件不在这个 git 仓库里')
        参.push('--', 相对)
      }
      const r = await 跑git(参, 仓)
      if (r.码 !== 0 && r.码 !== 1) throw new Error(String(r.错 || 'git diff 跑不起来').replace(/^fatal:\s*/, '').trim())
      let 补丁 = r.出
      if (全 !== '' && 补丁.trim() === '' && existsSync(全) && statSync(全).isFile()) {
        const 追 = await 跑git(['ls-files', '--others', '--exclude-standard', '--', 相对], 仓)
        if (追.码 === 0 && 追.出.trim() !== '') {
          if (statSync(全).size > 2 * 1024 * 1024) throw new Error('新文件太大（超过 2MB），先别看')
          const 文 = readFileSync(全, 'utf8')
          if (文.includes('\u0000')) throw new Error('只能看文本文件')
          补丁 = 造新文件补丁(相对, 文)
        }
      }
      const 截了 = 补丁.length > 400000
      if (截了) 补丁 = 补丁.slice(0, 400000)
      const 计 = 数增删(补丁)
      好回({ 路径: 全 !== '' ? 全 : 仓, 名: 全 !== '' ? basename(全) : '全部改动', 基准, 补丁, 加: 计.加, 减: 计.减, 截了 })
    } catch (e) {
      坏回(e)
    }
  })
}
