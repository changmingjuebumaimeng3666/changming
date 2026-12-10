const fs = require("node:fs");
const zlib = require("node:zlib");

const MAGIC = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);

function readEvents(file) {
  const buf = fs.readFileSync(file);
  let i = 0;
  let text = "";
  while (i < buf.length) {
    if (buf[i] !== 0x28 || buf[i + 1] !== 0xb5 || buf[i + 2] !== 0x2f || buf[i + 3] !== 0xfd) { i += 1; continue; }
    let end = buf.indexOf(MAGIC, i + 4);
    if (end < 0) end = buf.length;
    try { text += zlib.zstdDecompressSync(buf.subarray(i, end)).toString("utf8"); } catch {}
    i = end;
  }
  return text.split("\n").filter(Boolean).map((line) => JSON.parse(line));
}

const [src, keepArg, outPath] = process.argv.slice(2);
const keepTurns = Number(keepArg || 300);
const events = readEvents(src);

const spans = new Map();
let openTurn = null;
for (const event of events) {
  const data = event.data || {};
  if (event.type === "turn/start") { openTurn = data.turn; spans.set(openTurn, [event.seq, event.seq]); continue; }
  if (event.type === "turn/end" && openTurn !== null) { const span = spans.get(openTurn); if (span) span[1] = event.seq; openTurn = null; }
}
const turns = [...spans.keys()].sort((a, b) => a - b);
const firstKept = turns[Math.max(0, turns.length - keepTurns)];
const cutSeq = spans.get(firstKept)[0];

const dropped = events.filter((event) => event.seq < cutSeq);
const userMessages = dropped.filter((event) => event.type === "user/message");
const times = dropped.map((event) => event.time).filter(Boolean);
const from = new Date(Math.min(...times)).toISOString().slice(0, 16).replace("T", " ");
const to = new Date(Math.max(...times)).toISOString().slice(0, 16).replace("T", " ");

function textOf(event) {
  const parts = ((event.data || {}).content || []);
  return parts.filter((part) => part && part.type === "text").map((part) => part.text).join(" ").replace(/\s+/g, " ").trim();
}

const notes = [];
for (const event of userMessages) {
  const text = textOf(event);
  if (!text || text.length < 4) continue;
  if (text.startsWith("[") || text.startsWith("<") || text.startsWith("{\"")) continue;
  if (/^(Time sampled|Current runtime context|Current DSH|Current working|Browser time zone|Approval prompts)/.test(text)) continue;
  notes.push(text.slice(0, 90));
}

const seen = new Set();
const picked = [];
for (let i = notes.length - 1; i >= 0 && picked.length < 40; i -= Math.max(1, Math.floor(notes.length / 40))) {
  const note = notes[i];
  if (seen.has(note)) continue;
  seen.add(note);
  picked.push(note);
}
picked.reverse();

const lines = [];
lines.push("【这一段对话已折起来放在这里。原文在 记忆\\茅房，要细节可以回去取。】");
lines.push("");
lines.push(`时间：${from} 到 ${to}，共 ${turns.filter((turn) => turn < firstKept).length} 轮、${userMessages.length} 条我说的话、${dropped.length} 件事。`);
lines.push("");
lines.push("这期间我说过的（按时间先后，每条只留个头）：");
for (const note of picked) lines.push(`- ${note}`);
lines.push("");
lines.push("细节（工具回显、命令、截图、逐条往来的原话）不在上下文里，都在 记忆\\茅房 和 记忆\\原话；跟记忆库冲突时以记忆库为准。");

fs.writeFileSync(outPath, lines.join("\n") + "\n");
console.log(JSON.stringify({ out: outPath, chars: fs.statSync(outPath).size, droppedTurns: turns.filter((t) => t < firstKept).length, userMessages: userMessages.length }));
