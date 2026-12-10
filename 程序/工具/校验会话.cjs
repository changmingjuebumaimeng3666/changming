// 校验会话文件：帧能解、每行是 JSON、首行是 session、seq 连续、有消息
// 用法：node 校验会话.cjs <file.jsonl.zstd>
const fs = require('fs');
const z = require('zlib');
const MAGIC = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);

function readAll(file) {
  const buf = fs.readFileSync(file);
  const starts = [];
  let i = 0;
  while ((i = buf.indexOf(MAGIC, i)) !== -1) { starts.push(i); i++; }
  let txt = '', badFrames = 0;
  for (let k = 0; k < starts.length; k++) {
    const s = starts[k], e = k + 1 < starts.length ? starts[k + 1] : buf.length;
    try { txt += z.zstdDecompressSync(buf.subarray(s, e)).toString('utf8'); }
    catch { badFrames++; }
  }
  return { buf, starts: starts.length, txt, badFrames };
}

const f = process.argv[2];
if (!f || !fs.existsSync(f)) { console.log(JSON.stringify({ ok: false, why: '文件不存在' })); process.exit(2); }
const size = fs.statSync(f).size;
const { starts, txt, badFrames } = readAll(f);
const rawLines = txt.split('\n').filter((l) => l.trim());
let badLines = 0;
const types = {};
const seqs = [];
let firstType = null, users = 0, assistants = 0;
for (const l of rawLines) {
  let o;
  try { o = JSON.parse(l); } catch { badLines++; continue; }
  if (!firstType) firstType = o.type;
  types[o.type] = (types[o.type] || 0) + 1;
  if (typeof o.seq === 'number') seqs.push(o.seq);
  if (o.type === 'user/message') users++;
  if (o.type === 'assistant/message') assistants++;
}
let seqOk = seqs.length > 0;
for (let i = 0; i < seqs.length; i++) if (seqs[i] !== i) { seqOk = false; break; }

const res = {
  ok: badFrames === 0 && badLines === 0 && firstType === 'session' && seqOk && users > 0 && size > 1 << 20,
  文件: f, 大小MB: +(size / 1048576).toFixed(2), 帧数: starts, 坏帧: badFrames,
  行数: rawLines.length, 坏行: badLines, 首行类型: firstType,
  seq连续: seqOk, seq条数: seqs.length, seq最大: seqs.length ? seqs[seqs.length - 1] : null,
  用户消息: users, 助手消息: assistants,
  摘要: types['compaction/summary'] || 0, 交付物: types['deliverables/presented'] || 0,
};
console.log(JSON.stringify(res, null, 2));
process.exit(res.ok ? 0 : 1);
