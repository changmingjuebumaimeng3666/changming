// 会话索引.cjs — 把每个窗口的会话压成几行，给新窗口开场用。
// 用法：node 会话索引.cjs            默认今天
//       node 会话索引.cjs 2026-11-11
// 输出：D:\deepseek工作区\记忆\会话索引\<日期>.md  与  最近.md
// 只读会话文件，不调模型、不写库。

const fs = require('fs');
const path = require('path');
const z = require('zlib');

const ROOT = 'C:\\Users\\孙逸涛\\.dsh\\sessions';
const OUT = 'D:\\deepseek工作区\\记忆\\会话索引';
const MAGIC = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);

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
  const parts = [];
  for (let k = 0; k < starts.length; k++) {
    const s = starts[k], e = k + 1 < starts.length ? starts[k + 1] : buf.length;
    try { parts.push(z.zstdDecompressSync(buf.subarray(s, e))); } catch {}
  }
  return Buffer.concat(parts).toString('utf8');
}

function isNoise(t) {
  if (!t) return true;
  if (/system-reminder|Current runtime context|A skill is a reusable|<engram_profile>|<engram_memory_context>|<current_user_request>|<system-warning>/.test(t)) return true;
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
const dayKey = (ms) => { const d = new Date(ms); return `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`; };
const hhmm = (ms) => { const d = new Date(ms); return `${p2(d.getHours())}:${p2(d.getMinutes())}`; };
const one = (s, n) => String(s || '').replace(/\s+/g, ' ').trim().slice(0, n);

const day = process.argv[2] || dayKey(Date.now());
const sessions = [];

for (const f of listSessionFiles(ROOT)) {
  const sid = path.basename(path.dirname(f)).replace(/^session-/, '').slice(0, 8);
  let txt = '';
  try { txt = readText(f); } catch { continue; }
  if (!txt) continue;

  const s = { sid, first: null, last: null, user: 0, asst: 0, firstUser: '', lastUser: '', lastAsst: '', firstAsst: '' };
  for (const line of txt.split('\n')) {
    if (!line) continue;
    let o; try { o = JSON.parse(line.replace(/^\uFEFF/, '')); } catch { continue; }
    const isUser = o.type === 'user/message';
    const isAsst = o.type === 'assistant/message';
    if (!isUser && !isAsst) continue;
    const t = (isUser ? textOf(o.data, 'user') : textOf(o.data, 'assistant')).trim();
    if (!t || isNoise(t)) continue;
    const body = t.split(/<\/?current_user_request>/)[0].trim();
    if (!body) continue;
    const ms = o.time || 0;
    if (!ms) continue;
    if (!s.first || ms < s.first) s.first = ms;
    if (!s.last || ms > s.last) s.last = ms;
    if (isUser) {
      s.user++;
      if (!s.firstUser) s.firstUser = one(body, 60);
      s.lastUser = one(body, 60);
    } else {
      s.asst++;
      if (!s.firstAsst) s.firstAsst = one(body, 60);
      s.lastAsst = one(body, 60);
    }
  }
  if (s.user || s.asst) sessions.push(s);
}

const today = sessions.filter((s) => dayKey(s.last) === day);
today.sort((a, b) => b.last - a.last);
sessions.sort((a, b) => b.last - a.last);

fs.mkdirSync(OUT, { recursive: true });

const fmt = (s) => [
  `## ${hhmm(s.last)} ${s.sid}`,
  `- 开头：${s.firstUser || '（没有说话）'}`,
  `- 最近一句：${s.lastUser || '—'}`,
  `- 我最后回：${s.lastAsst || '—'}`,
  `- 条数：你说 ${s.user} / 我回 ${s.asst}；时间段 ${hhmm(s.first)}–${hhmm(s.last)}`,
].join('\n');

const dayFile = path.join(OUT, day + '.md');
const head = [`# 会话索引 ${day}`, '', `共 ${today.length} 个窗口今天说过话。`, ''];
fs.writeFileSync(dayFile, [...head, ...today.map(fmt), ''].join('\n'), 'utf8');

const recentFile = path.join(OUT, '最近.md');
const rhead = ['# 最近说话的几个窗口', '', `更新于 ${new Date().toLocaleString('zh-CN')}`, ''];
fs.writeFileSync(recentFile, [...rhead, ...sessions.slice(0, 8).map(fmt), ''].join('\n'), 'utf8');

console.log(`${day}: ${today.length} 个窗口 -> ${dayFile}`);
console.log(`最近: ${Math.min(8, sessions.length)} 个 -> ${recentFile}`);
