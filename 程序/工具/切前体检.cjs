// 切前体检.cjs — 只读：把一个会话文件拆开，报结构。
// 不写会话、不改文件，只在工作区出一份报告。
//
// 用法：node 切前体检.cjs <会话文件路径> [输出目录]

const fs = require('fs');
const path = require('path');
const z = require('zlib');

const MAGIC = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);

function readFrames(file) {
  const buf = fs.readFileSync(file);
  const starts = [];
  let i = 0;
  while ((i = buf.indexOf(MAGIC, i)) !== -1) { starts.push(i); i++; }
  const frames = [];
  for (let k = 0; k < starts.length; k++) {
    const s = starts[k], e = k + 1 < starts.length ? starts[k + 1] : buf.length;
    try { frames.push({ i: k, bytes: e - s, text: z.zstdDecompressSync(buf.subarray(s, e)).toString('utf8') }); }
    catch { frames.push({ i: k, bytes: e - s, text: '' }); }
  }
  return frames;
}

const src = process.argv[2];
if (!src || !fs.existsSync(src)) { console.error('给个会话文件路径'); process.exit(1); }
const outDir = process.argv[3] || path.join(path.dirname(src), '..', 'report');

const frames = readFrames(src);
const lines = [];
for (const f of frames) for (const ln of f.text.split('\n')) if (ln.trim()) lines.push(ln.replace(/^\uFEFF/, ''));

let ok = 0, bad = 0;
const types = new Map();
const seqs = [];
const splices = [];
const msgs = [];
const objs = [];

for (const ln of lines) {
  let o;
  try { o = JSON.parse(ln); } catch { bad++; continue; }
  ok++;
  objs.push(o);
  const t = o.type || '(no type)';
  types.set(t, (types.get(t) || 0) + 1);
  if (typeof o.seq === 'number') seqs.push(o.seq);
  if (o.splice || o.type === 'inbox/splice' || (o.data && o.data.splice)) splices.push(o);
  if (o.type === 'user/message' || o.type === 'assistant/message') {
    let chars = 0;
    try {
      const blocks = o.type === 'user/message' ? o.data.content : o.data.message.content;
      if (Array.isArray(blocks)) chars = blocks.filter(b => b && b.type === 'text').map(b => b.text || '').join('\n').length;
    } catch { }
    msgs.push({ seq: o.seq, type: o.type, time: o.time, chars });
  }
}

const seqSorted = [...seqs].sort((a, b) => a - b);
const seqMin = seqSorted[0], seqMax = seqSorted[seqSorted.length - 1];
const missing = [];
for (let s = seqMin; s <= seqMax; s++) if (!seqs.includes(s)) { missing.push(s); if (missing.length > 50) break; }

const totalChars = msgs.reduce((a, m) => a + m.chars, 0);
const top = [...msgs].sort((a, b) => b.chars - a.chars).slice(0, 10);

const r = [
  `# 会话结构体检`,
  ``,
  `文件：${src}`,
  `大小：${(fs.statSync(src).size / 1048576).toFixed(1)} MB，帧 ${frames.length} 个（帧大小 ${frames.map(f => (f.bytes / 1048576).toFixed(1)).join(' / ')} MB）`,
  `行：${lines.length} 条，解析成功 ${ok}，失败 ${bad}`,
  ``,
  `## 类型`,
  ...[...types.entries()].sort((a, b) => b[1] - a[1]).map(([t, n]) => `- ${t}: ${n}`),
  ``,
  `## seq`,
  `- 有 seq 的 ${seqs.length} 条，范围 ${seqMin} → ${seqMax}`,
  `- 缺号 ${missing.length ? missing.slice(0, 20).join(',') + (missing.length > 20 ? ' …' : '') : '无'}`,
  `- 重复 ${seqs.length - new Set(seqs).size}`,
  ``,
  `## splice`,
  `- 命中 ${splices.length} 条`,
  ...splices.slice(0, 5).map(o => `- ${JSON.stringify(o).slice(0, 200)}`),
  ``,
  `## 消息`,
  `- 消息 ${msgs.length} 条，文本合计 ${totalChars} 字（约 ${Math.round(totalChars / 1.5)} token）`,
  `- 最大的十条：`,
  ...top.map(m => `  - seq ${m.seq} ${m.type} ${m.chars} 字`),
];

fs.mkdirSync(outDir, { recursive: true });
const f = path.join(outDir, '结构体检.md');
fs.writeFileSync(f, r.join('\n') + '\n', 'utf8');
console.log(r.join('\n'));
console.log(`\n-> ${f}`);
