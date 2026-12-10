// 归档.cjs — 代谢器第二步：把指定块的原话抄到归档目录。
// 只读会话文件；只往工作区写。
//
// 用法：node 归档.cjs <sid前缀> <块号,逗号分隔> [块大小=40]
// 例：  node 归档.cjs ffb05775 1,2,3 40

const fs = require('fs');
const path = require('path');
const z = require('zlib');

const ROOT = 'C:\\Users\\孙逸涛\\.dsh\\sessions';
const OUT_BASE = 'D:\\deepseek工作区\\归档';
const MAGIC = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);
const MAX_BLOCK_CHARS = 60000;

function findSession(prefix) {
  const stack = [ROOT], hits = [];
  while (stack.length) {
    const cur = stack.pop();
    let ents = [];
    try { ents = fs.readdirSync(cur, { withFileTypes: true }); } catch { continue; }
    for (const e of ents) {
      const p = path.join(cur, e.name);
      if (e.isDirectory()) stack.push(p);
      else if (e.isFile() && e.name === 'session.v4.jsonl.zstd') {
        const sid = path.basename(path.dirname(p)).replace(/^session-/, '');
        if (!prefix || sid.startsWith(prefix)) hits.push({ sid, p });
      }
    }
  }
  return hits.sort((a, b) => fs.statSync(b.p).size - fs.statSync(a.p).size);
}

function readText(file) {
  const buf = fs.readFileSync(file);
  if (buf.length < 8) return '';
  const starts = [];
  let i = 0;
  while ((i = buf.indexOf(MAGIC, i)) !== -1) { starts.push(i); i++; }
  if (!starts.length) return '';
  const parts = [];
  for (let k = 0; k < starts.length; k++) {
    const s = starts[k], e = k + 1 < starts.length ? starts[k + 1] : buf.length;
    try { parts.push(z.zstdDecompressSync(buf.subarray(s, e))); } catch { }
  }
  return Buffer.concat(parts).toString('utf8');
}

function isNoise(t) {
  if (!t) return true;
  if (/system-reminder|Current runtime context|<engram_profile>|<engram_memory_context>|<current_user_request>|<system-warning>/.test(t)) return true;
  if (/^(Time sampled|Browser time zone|Elapsed since|This is a scheduled message|Evidence gate:|Palace review due today)/.test(t)) return true;
  return false;
}

function textOf(data, role) {
  try {
    const blocks = role === 'user' ? data.content : data.message.content;
    if (!Array.isArray(blocks)) return '';
    return blocks.filter(b => b && b.type === 'text').map(b => b.text).join('\n');
  } catch { return ''; }
}

const p2 = (n) => String(n).padStart(2, '0');
const hhmm = (ms) => { const d = new Date(ms); return `${d.getMonth() + 1}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };

const prefix = process.argv[2] || '';
const want = String(process.argv[3] || '').split(',').map(s => Number(s.trim())).filter(Boolean);
const blockSize = Number(process.argv[4] || 40);
if (!want.length) { console.error('要指定块号，例如 1,2,3'); process.exit(1); }

const files = findSession(prefix);
if (!files.length) { console.error('没找到会话'); process.exit(1); }
const { sid, p } = files[0];

const txt = readText(p);
const msgs = [];
for (const line of txt.split('\n')) {
  if (!line) continue;
  let o; try { o = JSON.parse(line.replace(/^\uFEFF/, '')); } catch { continue; }
  const isUser = o.type === 'user/message';
  const isAsst = o.type === 'assistant/message';
  if (!isUser && !isAsst) continue;
  const raw = (isUser ? textOf(o.data, 'user') : textOf(o.data, 'assistant')).trim();
  if (!raw || isNoise(raw)) continue;
  const body = raw.split(/<\/?current_user_request>/)[0].trim();
  if (!body || !o.time) continue;
  msgs.push({ time: o.time, role: isUser ? 'user' : 'asst', text: body });
}

const blocks = [];
let cur = [], curChars = 0;
for (const m of msgs) {
  cur.push(m); curChars += m.text.length;
  if (cur.length >= blockSize || curChars >= MAX_BLOCK_CHARS) { blocks.push({ items: cur }); cur = []; curChars = 0; }
}
if (cur.length) blocks.push({ items: cur });

const day = new Date().toISOString().slice(0, 10);
const dir = path.join(OUT_BASE, day);
fs.mkdirSync(dir, { recursive: true });

for (const no of want) {
  const b = blocks[no - 1];
  if (!b) { console.error(`第 ${no} 块不存在`); continue; }
  const first = b.items[0], last = b.items[b.items.length - 1];
  const chars = b.items.reduce((a, m) => a + m.text.length, 0);
  const lines = [
    `# 块 ${no}｜${hhmm(first.time)} → ${hhmm(last.time)}｜${b.items.length} 条｜${chars} 字`,
    '',
    '> 这里记当时为什么这么办：（待填）',
    '',
    `原会话：${sid}`,
    '',
    '---',
    '',
  ];
  for (const m of b.items) {
    lines.push(m.role === 'user' ? `**老大**（${hhmm(m.time)}）` : `**长命**（${hhmm(m.time)}）`, '', m.text, '');
  }
  const f = path.join(dir, `块${String(no).padStart(2, '0')}-${hhmm(first.time).replace(/[^0-9]/g, '')}.md`);
  fs.writeFileSync(f, lines.join('\n'), 'utf8');
  console.log(`块 ${no}: ${b.items.length} 条 ${chars} 字 -> ${f}`);
}
