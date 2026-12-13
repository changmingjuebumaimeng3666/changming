// 记忆钥匙 v1 —— 不依赖记忆插件，直接以只读方式打开库，把记忆倒成人话。
// 设计原则：只读、不写、不建索引、不改库；插件坏了也能用。
// 用法：
//   记忆钥匙.mjs --word 朗读桥        按词捞（全文索引，含旧说法）
//   记忆钥匙.mjs --time 2026-11-05    按天捞
//   记忆钥匙.mjs --from 2026-11-01 --to 2026-11-05
//   记忆钥匙.mjs --session ffb05775   按会话（谁在什么时候说的）
//   记忆钥匙.mjs --dump              全部有效条目，按时间倒序
//   记忆钥匙.mjs --export            导出到 记忆导出\<日期>\导出.md
//   记忆钥匙.mjs --room decision     按房间
//   加 --limit 30 控制条数（默认 20）

import { DatabaseSync } from 'node:sqlite'
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { spawn } from 'node:child_process'

const ROOT = process.env.DSH_ROOT ?? join(process.env.USERPROFILE || '.', '.dsh')
// 默认读真库（只读）。评测或演练时用 MEM_KEY_DB_DIR 指向副本库，一个字节都不碰真库。
const DSH = process.env.MEM_KEY_DB_DIR || join(process.env.USERPROFILE || process.env.HOME || '.', '.dsh', 'engram')

const args = process.argv.slice(2)
function opt(name, dflt) {
  const i = args.indexOf('--' + name)
  if (i >= 0 && i + 1 < args.length && !args[i + 1].startsWith('--')) return args[i + 1]
  return dflt
}
function flag(name) {
  return args.includes('--' + name)
}

const LIMIT = Number(opt('limit', '20')) || 20

function listDbs() {
  if (!existsSync(DSH)) {
    console.error('找不到记忆库目录：' + DSH)
    process.exit(2)
  }
  const out = []
  for (const f of readdirSync(DSH)) {
    if (!f.endsWith('.db')) continue
    if (f.startsWith('project-') || f === 'user.db' || f === 'shared.db') out.push(join(DSH, f))
  }
  return out
}

export function openAll() {
  const dbs = []
  for (const file of listDbs()) {
    try {
      const db = new DatabaseSync(file, { readOnly: true })
      const label = file.endsWith('user.db') ? 'user' : file.endsWith('shared.db') ? 'shared' : 'project'
      dbs.push({ file, label, db })
    } catch (e) {
      console.error('打不开 ' + file + '：' + e.message)
    }
  }
  return dbs
}

function ts(ms) {
  if (!ms) return '---------- --:--'
  const d = new Date(Number(ms))
  const p = (n) => String(n).padStart(2, '0')
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + ' ' + p(d.getHours()) + ':' + p(d.getMinutes())
}

function dayStart(s) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(s || '').trim())
  if (!m) return null
  return new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 0, 0, 0, 0).getTime()
}

const KIND_CN = { fact: '事实', decision: '决策', skill: '手艺', episode: '经历', preference: '偏好' }
const STATUS_CN = { active: '有效', archived: '归档', forgotten: '已忘' }

function fmtRow(r, label) {
  const kind = KIND_CN[r.kind] || r.kind
  const st = STATUS_CN[r.status] || r.status
  const body = String(r.content || '').replace(/\s+/g, ' ').trim()
  const room = r.slot_room ? '·' + r.slot_room : ''
  return ts(r.created_at) + '  [' + label + '/' + kind + room + (r.status === 'active' ? '' : '/' + st) + ']  ' + body + '  (' + String(r.id).slice(0, 8) + ')'
}

export function rowsWord(all, q, limit = LIMIT) {
  const out = []
  // FTS 用 OR 词元，和插件一致：中文切二元组，英文数字整词
  const tokens = []
  const cjk = q.match(/[\u3400-\u9fff]+/g) || []
  for (const seg of cjk) {
    if (seg.length === 1) tokens.push(seg)
    for (let i = 0; i + 2 <= seg.length; i++) tokens.push(seg.slice(i, i + 2))
  }
  for (const w of (q.match(/[A-Za-z0-9_]+/g) || [])) tokens.push(w.toLowerCase())
  const expr = tokens.map((t) => '"' + t.replace(/"/g, '""') + '"').join(' OR ')
  // 先捞一大把（最多 80 条），再按「实义词压中比例 + 新鲜度」重排。词检索本身只会撞词，
  // 重排才是让它能用的那一步（2026-11-06 在人话题上实测：裸词检索前五 25%，重排后 81.7%）。
  const pool = Math.max(limit * 16, 80)
  for (const { db, label } of all) {
    try {
      const sql = 'select n.* from nodes_fts f join nodes n on n.id = f.node_id where nodes_fts match ? limit ?'
      for (const r of db.prepare(sql).all(expr, pool)) out.push({ r, label })
    } catch (e) {
      console.error('[' + label + '] 词检索失败：' + e.message)
    }
  }
  return rankRows(out, q).slice(0, limit)
}

const STOP_BG = new Set(['什么', '怎么', '那个', '这个', '我们', '是不', '不是', '后来', '那次', '上次', '现在', '多少', '哪个', '哪一', '一下', '时候', '还有', '一个', '可以', '就是'])

function featsOf(q) {
  const out = new Set()
  for (const seg of q.match(/[\u3400-\u9fff]+/g) || []) {
    for (let i = 0; i + 2 <= seg.length; i++) {
      const bg = seg.slice(i, i + 2)
      if (!STOP_BG.has(bg)) out.add(bg)
    }
  }
  for (const w of q.match(/[A-Za-z0-9_]{2,}/g) || []) out.add(w.toLowerCase())
  return [...out]
}

export function rankRows(rows, q) {
  const fl = featsOf(q)
  const now = Date.now()
  return rows
    .map((x) => {
      const t = String(x.r.content || '').toLowerCase()
      let hit = 0
      for (const f of fl) if (t.includes(f)) hit++
      const cov = fl.length ? hit / fl.length : 0
      const ageDays = (now - Number(x.r.created_at)) / 86400000
      const fresh = 1 / (1 + ageDays / 30)
      return { x, s: cov * 10 + fresh }
    })
    .sort((a, b) => b.s - a.s)
    .map((y) => y.x)
}

export function rowsTime(all, from, to, limit = LIMIT) {
  const out = []
  for (const { db, label } of all) {
    try {
      const rows = db.prepare('select * from nodes where created_at >= ? and created_at < ? order by created_at desc limit ?').all(from, to, limit)
      for (const r of rows) out.push({ r, label })
    } catch (e) {
      console.error('[' + label + '] 时间检索失败：' + e.message)
    }
  }
  return out
}

export function rowsSession(all, prefix, limit = LIMIT) {
  const out = []
  for (const { db, label } of all) {
    try {
      const rows = db.prepare('select * from nodes where source_session_id like ? order by created_at desc limit ?').all('%' + prefix + '%', limit)
      for (const r of rows) out.push({ r, label })
    } catch (e) {
      console.error('[' + label + '] 会话检索失败：' + e.message)
    }
  }
  return out
}

export function rowsDump(all, room, limit = LIMIT) {
  const out = []
  for (const { db, label } of all) {
    try {
      const sql = room
        ? "select * from nodes where status = 'active' and slot_room like ? order by created_at desc limit ?"
        : "select * from nodes where status = 'active' order by created_at desc limit ?"
      const rows = room ? db.prepare(sql).all(room + '%', limit) : db.prepare(sql).all(limit)
      for (const r of rows) out.push({ r, label })
    } catch (e) {
      console.error('[' + label + '] 全倒失败：' + e.message)
    }
  }
  out.sort((a, b) => Number(b.r.created_at) - Number(a.r.created_at))
  return out.slice(0, room ? out.length : limit)
}

function show(title, rows) {
  console.log('== ' + title + '（' + rows.length + ' 条）')
  if (!rows.length) {
    console.log('   没找着。')
    return
  }
  rows.forEach((x, i) => console.log(String(i + 1).padStart(2) + '. ' + fmtRow(x.r, x.label)))
}

function exportMd(rows) {
  const now = new Date()
  const p = (n) => String(n).padStart(2, '0')
  const day = now.getFullYear() + '-' + p(now.getMonth() + 1) + '-' + p(now.getDate())
  const dir = join(ROOT, '记忆导出', day)
  mkdirSync(dir, { recursive: true })
  const lines = ['# 记忆导出 ' + day, '', '生成时间：' + ts(now.getTime()), '条数：' + rows.length, '']
  for (const x of rows) lines.push('- ' + fmtRow(x.r, x.label))
  const file = join(dir, '导出.md')
  writeFileSync(file, lines.join('\n') + '\n', 'utf8')
  console.log('已导出：' + file)
  return dir
}

// 单页网页：数据嵌在文件里，双击就能搜，不联网、不起服务、不依赖插件。
function exportHtml(rows) {
  const now = new Date()
  const p = (n) => String(n).padStart(2, '0')
  const day = now.getFullYear() + '-' + p(now.getMonth() + 1) + '-' + p(now.getDate())
  const dir = join(ROOT, '记忆导出', day)
  mkdirSync(dir, { recursive: true })
  const data = rows.map((x) => ({
    t: ts(x.r.created_at),
    k: KIND_CN[x.r.kind] || x.r.kind,
    s: x.r.status,
    w: x.label,
    r: x.r.slot_room || '',
    c: String(x.r.content || '').replace(/\s+/g, ' ').trim(),
    i: String(x.r.id).slice(0, 8),
  }))
  const html = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<title>记忆导出 ${day}</title>
<style>
 body{font:15px/1.6 "Microsoft YaHei",system-ui,sans-serif;margin:0;background:#f7f7f5;color:#222}
 header{position:sticky;top:0;background:#fff;border-bottom:1px solid #ddd;padding:12px 16px}
 h1{font-size:16px;margin:0 0 8px;font-weight:600}
 input{width:100%;box-sizing:border-box;padding:8px 10px;font-size:15px;border:1px solid #ccc;border-radius:6px}
 #meta{font-size:12px;color:#666;margin-top:6px}
 main{padding:8px 16px 40px}
 .row{border-bottom:1px solid #eee;padding:8px 0}
 .top{font-size:12px;color:#777}
 .c{white-space:pre-wrap;word-break:break-word}
 mark{background:#ffe58a}
 .none{color:#888;padding:24px 0}
</style></head><body>
<header><h1>记忆导出 ${day}</h1>
<input id="q" placeholder="输入几个词，空格分开（全部命中才算）" autofocus>
<div id="meta"></div></header>
<main id="list"></main>
<script>
const DATA = ${JSON.stringify(data)};
const q = document.getElementById('q'), list = document.getElementById('list'), meta = document.getElementById('meta');
function hl(text, words){
  if(!words.length) return text;
  let out = text;
  for (const w of words){
    if(!w) continue;
    const re = new RegExp(w.replace(/[.*+?^\${}()|[\]\\\\]/g,'\\\\$&'),'gi');
    out = out.replace(re, m => '<mark>'+m+'</mark>');
  }
  return out;
}
function render(){
  const words = q.value.trim().toLowerCase().split(/\\s+/).filter(Boolean);
  const hit = words.length ? DATA.filter(d => words.every(w => (d.c+' '+d.t+' '+d.k+' '+d.r).toLowerCase().includes(w))) : DATA;
  meta.textContent = '共 ' + DATA.length + ' 条，命中 ' + hit.length + ' 条';
  if(!hit.length){ list.innerHTML = '<div class="none">没找着。换个词试试，或者少一个词。</div>'; return; }
  list.innerHTML = hit.map(d =>
    '<div class="row"><div class="top">'+d.t+' · '+d.k+(d.r?'·'+d.r:'')+(d.s!=='active'?'·已归档':'')+' · '+d.i+'</div>'+
    '<div class="c">'+hl(d.c, words)+'</div></div>').join('');
}
q.addEventListener('input', render);
render();
</script></body></html>`
  const file = join(dir, '导出.html')
  writeFileSync(file, html, 'utf8')
  console.log('已导出网页：' + file)
  return dir
}

function main() {
  const all = openAll()
  if (!all.length) {
    console.error('没有可读的库。')
    process.exit(2)
  }
  const word = opt('word')
  const day = opt('time')
  const fromS = opt('from')
  const toS = opt('to')
  const session = opt('session')
  const room = opt('room')

  if (flag('html')) {
    const dump = rowsDump(all, null, 99999)
    console.log('全部有效条目 ' + dump.length + ' 条')
    exportMd(dump)
    const dir = exportHtml(dump)
    if (!flag('quiet')) {
      try { spawn('explorer.exe', [dir], { detached: true, stdio: 'ignore' }).unref() } catch (e) { console.error('打开文件夹失败：' + e.message) }
    }
    for (const d of all) d.db.close()
    return
  }

  let title = ''
  let rows = []
  if (word) {
    title = '按词：' + word
    rows = rowsWord(all, word)
  } else if (day) {
    const from = dayStart(day)
    if (from === null) {
      console.error('日期格式要是 2026-11-05 这样。')
      process.exit(2)
    }
    title = '按天：' + day
    rows = rowsTime(all, from, from + 86400000)
  } else if (fromS || toS) {
    const from = fromS ? dayStart(fromS) : 0
    const to = toS ? dayStart(toS) + 86400000 : Date.now() + 86400000
    if (from === null || to === null) {
      console.error('日期格式要是 2026-11-01 这样。')
      process.exit(2)
    }
    title = '按段：' + (fromS || '最早') + ' ~ ' + (toS || '今天')
    rows = rowsTime(all, from, to)
  } else if (session) {
    title = '按会话：' + session
    rows = rowsSession(all, session)
  } else if (room || flag('dump') || flag('export')) {
    title = room ? '按房间：' + room : '全部有效条目'
    rows = rowsDump(all, room)
  } else {
    console.log('记忆钥匙 v1（只读，不碰库）')
    console.log('  --word 朗读桥          按词捞')
    console.log('  --time 2026-11-05      按天捞')
    console.log('  --from 2026-11-01 --to 2026-11-05')
    console.log('  --session ffb05775     按会话')
    console.log('  --room decision        按房间')
    console.log('  --dump                 全倒（有效条目）')
    console.log('  --export               导出到 记忆导出\\<日期>\\导出.md')
    console.log('  --limit 30             条数')
    for (const d of all) console.log('  库：' + d.label + '  ' + d.file)
    process.exit(0)
  }

  if (rows.length) rows = rows.slice(0, Math.max(LIMIT, flag('dump') || flag('export') ? rows.length : 0))
  show(title, rows)
  if (flag('export')) exportMd(rows)
  for (const d of all) d.db.close()
}

// 只在直接运行时进 main；被评测脚本 import 时不自动跑
// 经目录联接（工具联接目录）调用时 Node 会把 argv[1] 解析成符号链接前的路径，
// 与 import.meta.url 不等，所以再按文件名兜一层，保证双击入口照样能跑。
if (process.argv[1] && (pathToFileURL(process.argv[1]).href === import.meta.url || /(^|[\\/])key\.mjs$/i.test(process.argv[1]))) main()
