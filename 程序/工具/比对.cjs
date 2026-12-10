// 比对两份会话文件：类型计数差异 + 引用完整性（只读，不写会话）
const fs = require('fs');
const zlib = require('zlib');

const MAGIC = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);

function readLines(file) {
  const buf = fs.readFileSync(file);
  const starts = [];
  for (let i = 0; i + 4 <= buf.length; i++) {
    if (buf[i] === 0x28 && buf[i + 1] === 0xb5 && buf[i + 2] === 0x2f && buf[i + 3] === 0xfd) starts.push(i);
  }
  const out = [];
  for (let k = 0; k < starts.length; k++) {
    const end = k + 1 < starts.length ? starts[k + 1] : buf.length;
    const frame = buf.subarray(starts[k], end);
    let text;
    try { text = zlib.zstdDecompressSync(frame).toString('utf8'); } catch { continue; }
    for (const line of text.split('\n')) {
      const t = line.trim();
      if (!t) continue;
      try { out.push(JSON.parse(t)); } catch { }
    }
  }
  return out;
}

function count(rows) {
  const m = new Map();
  for (const r of rows) m.set(r.type, (m.get(r.type) || 0) + 1);
  return m;
}

const a = process.argv[2];
const b = process.argv[3];
const A = readLines(a);
const B = readLines(b);
const ca = count(A), cb = count(B);

const types = [...new Set([...ca.keys(), ...cb.keys()])].sort();
const rows = [];
for (const t of types) {
  const x = ca.get(t) || 0, y = cb.get(t) || 0;
  rows.push([t, x, y, y - x]);
}

console.log('原件行数', A.length, '失败件行数', B.length);
console.log('类型 | 原件 | 失败件 | 差');
for (const [t, x, y, d] of rows) if (d !== 0 || x === 0) console.log(`${t} | ${x} | ${y} | ${d > 0 ? '+' + d : d}`);

// 失败件里是否还有图片/附件类记录
const attach = (arr) => arr.filter(r => /attach|image|asset|file/i.test(r.type)).length;
console.log('附件/图片类：原件', attach(A), '失败件', attach(B));

// 引用完整性：失败件里被引用但缺失的 id
const idsB = new Set();
for (const r of B) if (r.data && typeof r.data === 'object' && r.data.id) idsB.add(r.data.id);
let missing = 0;
for (const r of B) {
  const d = r.data || {};
  for (const key of ['messageSeqs', 'shadowedSeqs']) {
    if (Array.isArray(d[key])) { /* seq 引用另算 */ }
  }
  if (Array.isArray(d.messageIds)) for (const id of d.messageIds) if (!idsB.has(id)) missing++;
}
console.log('失败件内 messageIds 指向缺失：', missing);
