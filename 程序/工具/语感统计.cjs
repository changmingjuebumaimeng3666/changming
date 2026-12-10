// 语感统计（轻量版）：只统计句长与标点习惯，不分析内容。
// 用法：node 语感统计.cjs [sessionsRoot]
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const MAGIC = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);

function decompressFrames(buf) {
  const starts = [];
  let i = 0;
  while (true) {
    const k = buf.indexOf(MAGIC, i);
    if (k < 0) break;
    starts.push(k);
    i = k + 4;
  }
  if (!starts.length) return buf;
  const out = [];
  for (let n = 0; n < starts.length; n++) {
    const s = starts[n];
    const e = n + 1 < starts.length ? starts[n + 1] : buf.length;
    try {
      out.push(zlib.zstdDecompressSync(buf.subarray(s, e)));
    } catch {}
  }
  return Buffer.concat(out);
}

const root =
  process.argv[2] ||
  path.join(process.env.USERPROFILE || "C:\\Users\\孙逸涛", ".dsh", "sessions", "--D-deepseek~5DE5~4F5C~533A--");

const files = [];
(function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name === "session.v4.jsonl.zstd") files.push(p);
  }
})(root);

const texts = [];
for (const f of files) {
  let txt;
  try {
    txt = decompressFrames(fs.readFileSync(f)).toString("utf8");
  } catch {
    continue;
  }
  for (const line of txt.split("\n")) {
    if (!line.trim()) continue;
    let o;
    try {
      o = JSON.parse(line.replace(/^\uFEFF/, ""));
    } catch {
      continue;
    }
    if (o.type !== "user/message") continue;
    const c = o.data && o.data.content;
    if (!Array.isArray(c)) continue;
    const t = c
      .filter((b) => b && b.type === "text" && typeof b.text === "string")
      .map((b) => b.text)
      .join("\n")
      .trim();
    if (!t || t.length > 400) continue;
    if (/^(A skill is|<system-reminder>|\[Compressed|<engram_profile>)/.test(t)) continue;
    texts.push(t);
  }
}

const sents = [];
let withPunct = 0;
let multiline = 0;
const filler = {};
const WORDS = ["嗯", "呃", "啊", "那个", "就是说", "就是", "然后", "嘛", "吧", "呢", "呀", "哦", "诶", "对", "其实", "反正"];
for (const t of texts) {
  if (/[。，！？]/.test(t)) withPunct++;
  if (t.includes("\n")) multiline++;
  for (const w of WORDS) if (t.includes(w)) filler[w] = (filler[w] || 0) + 1;
  for (const s of t.split(/[。！？!?；;，,~～…\n]+/)) {
    const v = s.trim();
    if (v.length > 1 && v.length <= 60) sents.push(v.length);
  }
}

const sorted = [...sents].sort((a, b) => a - b);
const q = (p) => (sorted.length ? sorted[Math.floor((sorted.length - 1) * p)] : 0);

console.log(
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      sessions: files.length,
      messages: texts.length,
      sentences: sorted.length,
      medianSentence: q(0.5),
      p75: q(0.75),
      p90: q(0.9),
      punctMsgRate: +(withPunct / Math.max(1, texts.length)).toFixed(2),
      multilineRate: +(multiline / Math.max(1, texts.length)).toFixed(2),
      filler: Object.entries(filler)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 8),
    },
    null,
    1,
  ),
);
