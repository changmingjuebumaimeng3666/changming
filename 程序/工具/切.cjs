// 切会话 v2：保留最近 N 轮 + 全量用户原话 + 摘要 + 最后一条标题/模型选择，其余丢掉；只写新文件
// 用法：node 切.cjs <源.jsonl.zstd> <输出.jsonl.zstd> [保留轮数=300]
const fs = require('fs');
const z = require('zlib');
const path = require('path');

const MAGIC = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);

function readFrames(file) {
  const buf = fs.readFileSync(file);
  const starts = [];
  let i = 0;
  while ((i = buf.indexOf(MAGIC, i)) !== -1) { starts.push(i); i++; }
  const frames = [];
  for (let k = 0; k < starts.length; k++) {
    const s = starts[k], e = k + 1 < starts.length ? starts[k + 1] : buf.length;
    try { frames.push(z.zstdDecompressSync(buf.subarray(s, e)).toString('utf8')); } catch { frames.push(''); }
  }
  return frames;
}

const KEEP_ALWAYS = new Set([
  'session', 'permission/preset', 'sandbox/mode', 'approval/policy', 'compaction/summary',
  // v3（2026-11-17 首次手术失败后补）：这四类是宿主重建界面要用的，不能切
  'deliverables/presented', 'request/header', 'session/end-seed',
  'approval/asked', 'approval/decided',
]);
const KEEP_LAST = new Set(['session/title', 'model/selection']);

const src = process.argv[2];
const out = process.argv[3];
const keepTurns = Number(process.argv[4] || 300);
if (!src || !out || !fs.existsSync(src)) { console.error('用法：node 切.cjs <源> <输出> [轮数]'); process.exit(1); }

const items = [];
for (const raw of readFrames(src).join('').split('\n')) {
  if (!raw.trim()) continue;
  try { items.push({ raw, o: JSON.parse(raw) }); } catch { /* 坏行丢 */ }
}

let maxTurn = 0;
for (const { o } of items) {
  const t = o.data && typeof o.data.turn === 'number' ? o.data.turn : null;
  if (t && t > maxTurn) maxTurn = t;
}
const cutoff = Math.max(1, maxTurn - keepTurns + 1);

// 找出最后一条标题与模型选择
const lastIdxOf = {};
items.forEach((it, idx) => { const t = it.o.type; if (KEEP_LAST.has(t)) lastIdxOf[t] = idx; });

const turnOf = (o) => (o.data && typeof o.data.turn === 'number' ? o.data.turn : null);

const keepIdx = [];
let dropped = 0;
items.forEach((it, idx) => {
  const o = it.o, t = o.type;
  if (KEEP_ALWAYS.has(t)) { keepIdx.push(idx); return; }
  if (KEEP_LAST.has(t)) { if (lastIdxOf[t] === idx) keepIdx.push(idx); else dropped++; return; }
  if (t === 'compaction/prune' || t === 'compaction/start' || t === 'compaction/end') {
    const tn = turnOf(o);
    if (tn !== null && tn >= cutoff) keepIdx.push(idx); else dropped++;
    return;
  }
  const tn = turnOf(o);
  if (tn !== null && tn >= cutoff) { keepIdx.push(idx); return; }
  if (t === 'user/message') { keepIdx.push(idx); return; }   // 他的原话，不论多早都留
  dropped++;
});

// 重建
const turnOffset = cutoff - 1;
let seq = 0;
const seqMap = new Map();
const outLines = [];
for (const idx of keepIdx) {
  const o = JSON.parse(items[idx].raw);
  if (o.data && typeof o.data.turn === 'number') o.data.turn = Math.max(1, o.data.turn - turnOffset);
  if (typeof o.seq === 'number') { seqMap.set(o.seq, seq); o.seq = seq; seq++; }
  outLines.push(JSON.stringify(o));
}

// 修引用
let firstUserSeq = null;
for (const line of outLines) {
  if (!line) continue;
  try { const o = JSON.parse(line); if (o.type === 'user/message' && typeof o.seq === 'number') { firstUserSeq = o.seq; break; } } catch {}
}
for (let i = 0; i < outLines.length; i++) {
  const o = JSON.parse(outLines[i]);
  let changed = false;
  if (o.type === 'session/title' && o.data && Array.isArray(o.data.messageSeqs)) {
    o.data.messageSeqs = o.data.messageSeqs.filter((s) => seqMap.has(s)).map((s) => seqMap.get(s));
    // 标题的记录全被切掉时，侧栏会把它当成「新会话」；退一步指到保留下来的第一条用户消息
    if (!o.data.messageSeqs.length && firstUserSeq !== null) o.data.messageSeqs = [firstUserSeq];
    changed = true;
  }
  if (o.type === 'compaction/prune' && o.data && Array.isArray(o.data.shadowedSeqs)) {
    const kept = o.data.shadowedSeqs.filter((s) => seqMap.has(s)).map((s) => seqMap.get(s));
    if (!kept.length) { outLines[i] = null; continue; }
    o.data.shadowedSeqs = kept;
    changed = true;
  }
  if (changed) outLines[i] = JSON.stringify(o);
}

const finalLines = outLines.filter(Boolean);
// 末尾若停在没结束的回合（缺 turn/end），宿主可能整份不认；截到最后一个 turn/end
let lastEndIdx = -1;
for (let i = finalLines.length - 1; i >= 0; i--) {
  try { if (JSON.parse(finalLines[i]).type === 'turn/end') { lastEndIdx = i; break; } } catch {}
}
if (lastEndIdx >= 0 && lastEndIdx < finalLines.length - 1) finalLines.length = lastEndIdx + 1;
// 按「整行成组」压缩，绝不能把一行 JSON 劈到两帧里（v2 手术失败的隐藏原因）
const bufOut = [];
const CHUNK = 1 << 20;
let group = [];
let groupBytes = 0;
for (const line of finalLines) {
  const b = Buffer.byteLength(line, 'utf8') + 1;
  if (groupBytes && groupBytes + b > CHUNK) {
    bufOut.push(z.zstdCompressSync(Buffer.from(group.join('\n') + '\n', 'utf8')));
    group = [];
    groupBytes = 0;
  }
  group.push(line);
  groupBytes += b;
}
if (group.length) bufOut.push(z.zstdCompressSync(Buffer.from(group.join('\n') + '\n', 'utf8')));
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, Buffer.concat(bufOut));

const inBytes = fs.statSync(src).size, outBytes = fs.statSync(out).size;
const count = (s) => finalLines.filter((l) => l.includes(`"${s}"`)).length;
console.log(JSON.stringify({
  输出: out, 保留轮数: keepTurns, 原轮数: maxTurn, 切口轮: cutoff,
  原行数: items.length, 保留行数: finalLines.length, 丢行数: dropped,
  保留用户消息: count('user/message'), 保留助手消息: count('assistant/message'),
  保留标题: count('session/title'), 保留摘要: count('compaction/summary'),
  原大小MB: +(inBytes / 1048576).toFixed(1), 新大小MB: +(outBytes / 1048576).toFixed(1),
  新seq最大: seq - 1,
}, null, 2));
