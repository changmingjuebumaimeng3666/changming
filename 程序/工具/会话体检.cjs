// 会话体检.cjs — 看每个窗口的会话有多大，接近上限提前报。
// 用法：node 会话体检.cjs        只读会话文件，不调模型、不写库。
// 输出：D:\deepseek工作区\记忆\会话体检.json，并打印最大的五个。
// 估算：字符数 / 1.5 ≈ token（中英混排的粗算，只用来排大小、定危险，不当账单）。

const fs = require('fs');
const path = require('path');
const z = require('zlib');

const ROOT = 'C:\\Users\\孙逸涛\\.dsh\\sessions';
const OUT = 'D:\\deepseek工作区\\记忆\\会话体检.json';
const MAGIC = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);
const LIMIT = 1000000;      // 上下文上限（只作参考，会话文件保存的是全部历史，会超过它）
const WARN_MB = 8, DANGER_MB = 25;   // 按文件体积判：8MB 起留神，25MB 起该开新窗或考虑手术

function listFiles(dir) {
  const out = [], stack = [dir];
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

const rows = [];
for (const f of listFiles(ROOT)) {
  let text = '';
  try { text = readText(f); } catch { continue; }
  const lines = text.split('\n').filter(l => l.trim().length > 0);
  const chars = text.length;
  const est = Math.round(chars / 1.5);
  const ratio = est / LIMIT;
  const st = fs.statSync(f);
  const mb = +(st.size / 1048576).toFixed(1);
  rows.push({
    sid: path.basename(path.dirname(f)).slice(0, 16),
    mb,
    lines: lines.length,
    chars,
    estTokens: est,
    ratio: +ratio.toFixed(2),
    level: mb >= DANGER_MB ? 'danger' : mb >= WARN_MB ? 'warn' : 'ok',
    mtime: st.mtime.toISOString().slice(0, 16).replace('T', ' '),
  });
}

rows.sort((a, b) => b.estTokens - a.estTokens);
const out = {
  at: new Date().toISOString().slice(0, 19).replace('T', ' '),
  count: rows.length,
  totalGB: +(rows.reduce((s, r) => s + r.mb, 0) / 1024).toFixed(2),
  danger: rows.filter(r => r.level === 'danger').length,
  warn: rows.filter(r => r.level === 'warn').length,
  sessions: rows,
};
fs.mkdirSync(path.dirname(OUT), { recursive: true });
fs.writeFileSync(OUT, JSON.stringify(out, null, 2), 'utf8');

console.log(`会话 ${out.count} 个，共 ${out.totalGB} GB，告警 ${out.warn}，危险 ${out.danger}`);
console.log('（token 是全文估算，不是当前上下文；体积才是硬信号）');
for (const r of rows.slice(0, 5)) {
  console.log(`${r.level.padEnd(6)} ${r.sid} ${r.mb}MB ${r.lines}行 全文约${(r.estTokens / 1000).toFixed(0)}K token  ${r.mtime}`);
}
