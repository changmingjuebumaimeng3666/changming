// 清单.cjs — 代谢器第一步：只读。
// 把一个会话切成块，算大小、写提要，生成一张表给人挑。
// 不写会话文件、不调模型、不碰库。
//
// 用法：node 清单.cjs [sid前缀] [块大小=40]
// 例：  node 清单.cjs ffb05775 40

const fs = require('fs');
const path = require('path');
const z = require('zlib');

const ROOT = 'C:\\Users\\孙逸涛\\.dsh\\sessions';
const OUT = 'D:\\deepseek工作区\\设计\\清单';
const MAGIC = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);
const KEEP_RECENT = 200;      // 最近这么多条必留
const MAX_BLOCK_CHARS = 60000; // 一块别超过这个字符数

function findSession(prefix) {
  const stack = [ROOT];
  const hits = [];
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
const hhmm = (ms) => { const d = new Date(ms); return `${p2(d.getMonth() + 1)}-${p2(d.getDate())} ${p2(d.getHours())}:${p2(d.getMinutes())}`; };
const one = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);

const prefix = process.argv[2] || '';
const blockSize = Number(process.argv[3] || 40);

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
  if (!body) continue;
  if (!o.time) continue;
  msgs.push({ time: o.time, role: isUser ? 'user' : 'asst', chars: body.length, head: one(body, 50) });
}

console.log(`会话 ${sid}: 有效消息 ${msgs.length} 条`);

// 切块：按条数切，超过字符上限就提前断
const blocks = [];
let cur = [];
let curChars = 0;
for (const m of msgs) {
  cur.push(m);
  curChars += m.chars;
  if (cur.length >= blockSize || curChars >= MAX_BLOCK_CHARS) {
    blocks.push({ items: cur, chars: curChars });
    cur = []; curChars = 0;
  }
}
if (cur.length) blocks.push({ items: cur, chars: curChars });

// 最近 KEEP_RECENT 条所在块，标必留
const keepFrom = Math.max(0, msgs.length - KEEP_RECENT);
const keepTime = msgs[keepFrom] ? msgs[keepFrom].time : Infinity;

const rows = blocks.map((b, idx) => {
  const first = b.items[0], last = b.items[b.items.length - 1];
  const keep = first.time >= keepTime;
  const users = b.items.filter(x => x.role === 'user');
  return {
    no: idx + 1,
    from: hhmm(first.time),
    to: hhmm(last.time),
    count: b.items.length,
    chars: b.chars,
    firstUser: one(users[0] ? users[0].head : first.head, 40),
    lastUser: one(users[users.length - 1] ? users[users.length - 1].head : last.head, 40),
    verdict: keep ? '必留' : '待定',
  };
});

fs.mkdirSync(OUT, { recursive: true });
const stamp = new Date().toISOString().slice(0, 10);
const mdPath = path.join(OUT, `${sid}-${stamp}.md`);
const jsonPath = path.join(OUT, `${sid}-${stamp}.json`);

const total = msgs.reduce((a, m) => a + m.chars, 0);
const head = [
  `# 会话清单 ${sid}`,
  '',
  `生成于 ${new Date().toLocaleString('zh-CN')}，只读；块大小 ${blockSize} 条 / 上限 ${MAX_BLOCK_CHARS} 字符。`,
  `有效消息 ${msgs.length} 条，共 ${total} 字符（约 ${Math.round(total / 1.5)} token）。`,
  `最近 ${KEEP_RECENT} 条标「必留」，其余「待定」。`,
  '',
  '| # | 时间段 | 条数 | 字符 | 首句 | 尾句 | 判 |',
  '|---|---|---|---|---|---|---|',
];
for (const r of rows) {
  head.push(`| ${r.no} | ${r.from} → ${r.to} | ${r.count} | ${r.chars} | ${r.firstUser} | ${r.lastUser} | ${r.verdict} |`);
}
fs.writeFileSync(mdPath, head.join('\n') + '\n', 'utf8');
fs.writeFileSync(jsonPath, JSON.stringify({ sid, blockSize, total, keepRecent: KEEP_RECENT, rows }, null, 2), 'utf8');

console.log(`块数 ${rows.length}，待定 ${rows.filter(r => r.verdict === '待定').length}，必留 ${rows.filter(r => r.verdict === '必留').length}`);
console.log(`-> ${mdPath}`);
