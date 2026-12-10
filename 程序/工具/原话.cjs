// 原话.cjs — 把会话里的原话按天落盘，给长期记忆留证据。
// 用法：node 原话.cjs [YYYY-MM-DD]      默认今天
//       node 原话.cjs --from 2026-11-01 --to 2026-11-04
// 输出：D:\deepseek工作区\记忆\原话\<日期>.md（每人一句，带时间与原话）
// 只读会话文件，不写库、不改配置。

const fs = require('fs');
const path = require('path');
const z = require('zlib');

const ROOT = 'C:\\Users\\孙逸涛\\.dsh\\sessions';
const OUTDIR = 'D:\\deepseek工作区\\记忆\\原话';
const MAGIC = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);
const TAIL_FRAMES = 100000;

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

function readText(file) {
  const buf = fs.readFileSync(file);
  if (buf.length < 8) return '';
  const starts = [];
  let i = 0;
  while ((i = buf.indexOf(MAGIC, i)) !== -1) { starts.push(i); i++; }
  if (!starts.length) return '';
  const from = Math.max(0, starts.length - TAIL_FRAMES);
  const parts = [];
  for (let k = from; k < starts.length; k++) {
    const s = starts[k], e = k + 1 < starts.length ? starts[k + 1] : buf.length;
    try { parts.push(z.zstdDecompressSync(buf.subarray(s, e))); } catch {}
  }
  return Buffer.concat(parts).toString('utf8');
}

// 噪声：系统注入的说明书、定时任务提醒、运行时快照
function isNoise(t) {
  if (!t) return true;
  if (/system-reminder|Current runtime context|A skill is a reusable|<engram_profile>|<engram_memory_context>|<current_user_request>|<system-warning>/.test(t)) return true;
  if (/^(Time sampled|Browser time zone|Elapsed since|This is a scheduled message)/.test(t)) return true;
  return false;
}

function textOf(data, role) {
  try {
    const blocks = role === 'user' ? data.content : data.message.content;
    if (!Array.isArray(blocks)) return '';
    return blocks.filter(b => b && b.type === 'text').map(b => b.text).join('\n');
  } catch { return ''; }
}

function p(n) { return String(n).padStart(2, '0'); }
function dayKey(ms) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}
function hhmm(ms) {
  const d = new Date(ms);
  return `${p(d.getHours())}:${p(d.getMinutes())}`;
}

// 前后文模式：node 原话.cjs --around <session前缀> <HH:MM> [半窗]
// 找出这句原话，把它前后各 N 条（默认 3）按时间打印出来，给"点开看现场"用。
const argv = process.argv.slice(2);
if (argv[0] === '--around') {
  const wantSid = String(argv[1] || '');
  const wantTime = String(argv[2] || '');
  const span = Math.max(1, Math.min(6, Number(argv[3]) || 3));
  const wantDay = String(argv[4] || '');
  const all = [];
  for (const f of listSessionFiles(ROOT)) {
    const sid = path.basename(path.dirname(f)).replace(/^session-/, '');
    if (!sid.startsWith(wantSid)) continue;
    const txt = readText(f);
    if (!txt) continue;
    let idx = 0;
    for (const line of txt.split('\n')) {
      if (!line) continue;
      let o; try { o = JSON.parse(line.replace(/^\uFEFF/, "")); } catch { continue; }
      const isUser = o.type === 'user/message';
      const isAsst = o.type === 'assistant/message';
      if (!isUser && !isAsst) continue;
      const t = (isUser ? textOf(o.data, 'user') : textOf(o.data, 'assistant')).trim();
      if (!t || isNoise(t)) continue;
      const body = t.split(/<\/?current_user_request>/)[0].trim();
      if (!body) continue;
      all.push({ ms: o.time || 0, who: isUser ? '老大' : '我', body: body.replace(/\s+/g, ' ').slice(0, 400), idx: idx++ });
    }
  }
  all.sort((a, b) => a.ms - b.ms);
  const hit = all.findIndex((r) => hhmm(r.ms) === wantTime && (!wantDay || dayKey(r.ms) === wantDay));
  if (hit < 0) { console.log('没找到这个时间点的原话'); process.exit(0); }
  const lo = Math.max(0, hit - span), hi = Math.min(all.length, hit + span + 1);
  for (let k = lo; k < hi; k++) {
    const r = all[k];
    console.log(`${k === hit ? '>' : ' '} [${hhmm(r.ms)}] ${r.who}: ${r.body.slice(0, 200)}`);
  }
  process.exit(0);
}

let from = null, to = null;
if (argv[0] === '--from') {
  from = argv[1]; to = argv[3] || argv[1];
} else if (argv[0]) {
  from = argv[0]; to = argv[0];
} else {
  from = to = dayKey(Date.now());
}

const rows = [];
for (const f of listSessionFiles(ROOT)) {
  const txt = readText(f);
  if (!txt) continue;
  const sid = path.basename(path.dirname(f)).replace(/^session-/, '').slice(0, 8);
  for (const line of txt.split('\n')) {
    if (!line) continue;
    let o; try { o = JSON.parse(line.replace(/^\uFEFF/, "")); } catch { continue; }
    if (o.type !== 'user/message') continue;
    const t = textOf(o.data, 'user').trim();
    if (!t || isNoise(t)) continue;
    const ms = o.time || 0;
    if (!ms) continue;
    const key = dayKey(ms);
    if (from && key < from) continue;
    if (to && key > to) continue;
    // 去掉夹在正文里的元信息尾巴
    const body = t.split(/<\/?current_user_request>|<current_user_request>/)[0].trim();
    if (!body) continue;
    rows.push({ ms, key, sid, body: body.replace(/\s+/g, ' ').slice(0, 1200) });
  }
}

const seen = new Set();
const dedup = [];
for (const r of rows.sort((a, b) => a.ms - b.ms)) {
  const k = r.key + '|' + r.body;
  if (seen.has(k)) continue;
  seen.add(k);
  dedup.push(r);
}

fs.mkdirSync(OUTDIR, { recursive: true });
const byDay = new Map();
for (const r of dedup) {
  if (!byDay.has(r.key)) byDay.set(r.key, []);
  byDay.get(r.key).push(r);
}

for (const [key, list] of byDay) {
  const file = path.join(OUTDIR, key + '.md');
  const lines = [`# ${key} 原话`, '', `共 ${list.length} 条，只记用户说的，不带我的回复。`, ''];
  for (const r of list) lines.push(`- ${hhmm(r.ms)}（${r.sid}）${r.body}`);
  fs.writeFileSync(file, lines.join('\n') + '\n', 'utf8');
  console.log(`${key}: ${list.length} 条 -> ${file}`);
}

if (!byDay.size) console.log('没有匹配到原话');
