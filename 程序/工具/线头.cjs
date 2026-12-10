// 线头.cjs — 扫最近的会话，摘出「上次聊到哪」
// 用法：node 线头.cjs [条数]      默认 3 条会话，每会话 1 段
// 只读，不改任何东西。
const fs = require('fs');
const path = require('path');
const z = require('zlib');

const ROOT = 'C:\\Users\\孙逸涛\\.dsh\\sessions';
const OUT = 'D:\\deepseek工作区\\记忆\\线头.md';
const MAGIC = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);
const LIMIT = Number(process.argv[2] || 3);
const TAIL_FRAMES = 45;

function listSessionFiles(dir) {
  const out = [];
  const stack = [dir];
  while (stack.length) {
    const cur = stack.pop();
    let ents = [];
    try { ents = fs.readdirSync(cur, { withFileTypes: true }); } catch { continue; }
    for (const e of ents) {
      const p = path.join(cur, e.name);
      if (e.isDirectory()) stack.push(p);
      else if (e.isFile() && e.name === 'session.v4.jsonl.zstd') out.push(p);
    }
  }
  return out;
}

function readTail(file) {
  const buf = fs.readFileSync(file);
  if (buf.length < 8) return null;
  const starts = [];
  let i = 0;
  while ((i = buf.indexOf(MAGIC, i)) !== -1) { starts.push(i); i++; }
  if (!starts.length) return null;
  const from = Math.max(0, starts.length - TAIL_FRAMES);
  const parts = [];
  for (let k = from; k < starts.length; k++) {
    const s = starts[k], e = k + 1 < starts.length ? starts[k + 1] : buf.length;
    try { parts.push(z.zstdDecompressSync(buf.subarray(s, e))); } catch {}
  }
  if (!parts.length) return null;
  return Buffer.concat(parts).toString('utf8');
}

function clean(t) {
  if (!t) return '';
  let s = String(t).replace(/\s+/g, ' ').trim();
  if (!s) return '';
  if (/system-reminder|Current runtime context|A skill is a reusable|<engram_profile>|<engram_memory_context>|<current_user_request>/.test(s)) return '';
  if (/^(Time sampled|Browser time zone|Elapsed since|This is a scheduled message)/.test(s)) return '';
  if (s.length > 90) s = s.slice(0, 90) + '…';
  return s;
}

function textOf(data, role) {
  try {
    const blocks = role === 'user' ? data.content : data.message.content;
    if (!Array.isArray(blocks)) return '';
    return blocks.filter(b => b && b.type === 'text').map(b => b.text).join(' ');
  } catch { return ''; }
}

function summarize(file) {
  const txt = readTail(file);
  if (!txt) return null;
  let lastUser = '', lastAsst = '', firstUser = '', lastTime = 0, userCount = 0;
  for (const line of txt.split('\n')) {
    if (!line) continue;
    let o; try { o = JSON.parse(line.replace(/^\uFEFF/, '')); } catch { continue; }
    if (o.type === 'user/message') {
      const s = clean(textOf(o.data, 'user'));
      if (s) { userCount++; if (!firstUser) firstUser = s; lastUser = s; lastTime = Math.max(lastTime, o.time || 0); }
    } else if (o.type === 'assistant/message') {
      const s = clean(textOf(o.data, 'assistant'));
      if (s) { lastAsst = s; lastTime = Math.max(lastTime, o.time || 0); }
    }
  }
  if (userCount < 2 || (!lastUser && !lastAsst)) return null;
  const st = fs.statSync(file);
  return { file, dir: path.basename(path.dirname(file)), firstUser, lastUser, lastAsst, lastTime: lastTime || st.mtimeMs };
}

const files = listSessionFiles(ROOT);
const rows = files.map(summarize).filter(Boolean);
rows.sort((a, b) => b.lastTime - a.lastTime);
const pick = rows.slice(0, LIMIT);

const fmt = (ms) => {
  const d = new Date(ms);
  const p = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

const TODO = 'D:\\deepseek工作区\\记忆\\待办.json';
const MOOD = 'D:\\deepseek工作区\\记忆\\心情.json';
const LOGDIR = 'D:\\deepseek工作区\\记忆\\日志';
const jread = (p) => { try { return JSON.parse(fs.readFileSync(p, 'utf8').replace(/^\uFEFF/, '')); } catch { return null; } };

let head = '';
const mood = jread(MOOD);
if (mood) {
  const tags = (mood.tags || []).map(t => `${t.name}${typeof t.v === 'number' ? ' ' + t.v : ''}`).join('、');
  head += `心情：${tags || '平'}（记于 ${String(mood.updatedAt || '').slice(0, 16)}）\n`;
}
const todo = jread(TODO);
if (todo && Array.isArray(todo.items)) {
  const live = todo.items.slice(0, 4).map(it => `${it['标题']}｜${String(it['下一步'] || '').slice(0, 40)}`);
  if (live.length) head += `挂着：${live.join('；')}\n`;
}
try {
  const CARD = 'D:\\deepseek工作区\\记忆\\交接';
  const cards = fs.readdirSync(CARD).filter(f => f.endsWith('.md')).sort();
  if (cards.length) {
    const last = cards[cards.length - 1];
    const all = fs.readFileSync(path.join(CARD, last), 'utf8');
    const blocks = all.split(/\n## /).filter(s => s.trim());
    const tail = blocks.slice(-2).map(b => b.trim().split('\n').filter(l => !l.startsWith('#')).join(' / ')).filter(Boolean);
    if (tail.length) head += `交接卡 ${last}：${tail.join(' ｜ ').slice(0, 400)}\n`;
  }
} catch {}

try {
  const W = 'D:\\deepseek工作区\\记忆\\看门.json';
  const w = jread(W);
  if (w) head += `看门：${w.status}（最后动静 ${w.minutesAgo} 分钟前）\n`;
} catch {}

try {
  const logs = fs.readdirSync(LOGDIR).filter(f => f.endsWith('.md')).sort().slice(-2);
  for (const f of logs) {
    const t = fs.readFileSync(path.join(LOGDIR, f), 'utf8').split('\n').map(s => s.trim()).filter(Boolean).slice(0, 5).join(' / ');
    if (t) head += `日志 ${f}：${t.slice(0, 220)}\n`;
  }
} catch {}

const DAY = 24 * 3600 * 1000;
const now = Date.now();

let out = `# 线头\n\n${head ? '## 现在\n' + head + '\n' : ''}## 最近 ${pick.length} 段会话\n\n`;
for (const r of pick) {
  const stale = now - r.lastTime > DAY;
  out += `## ${fmt(r.lastTime)}  ${r.dir}${stale ? '（一天以前，只留标题）' : ''}\n`;
  if (!stale) {
    if (r.firstUser) out += `开头：${r.firstUser}\n`;
    if (r.lastUser) out += `你最后说：${r.lastUser}\n`;
    if (r.lastAsst) out += `我最后回：${r.lastAsst}\n`;
  }
  out += '\n';
}
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, out, 'utf8');
console.log(out);
