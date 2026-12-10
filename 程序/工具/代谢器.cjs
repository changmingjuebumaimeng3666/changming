const fs = require("node:fs");
const zlib = require("node:zlib");

const MAGIC = Buffer.from([0x28, 0xb5, 0x2f, 0xfd]);
const LIMIT = 400;
const KEEP = 300;
const SAFE_KEYS = new Set(["id", "callId", "toolCallId", "attachmentId", "mediaType", "role", "kind", "type", "name", "cwd", "agentPreset", "provider", "model", "compactionId"]);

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

function writeEvents(file, events) {
  const lines = events.map((event, index) => { if (index > 0) event.seq = index - 1; return JSON.stringify(event); });
  const parts = [zlib.zstdCompressSync(Buffer.from(lines[0] + "\n", "utf8"))];
  let group = [];
  let size = 0;
  for (const line of lines.slice(1)) {
    if (size + line.length > 1024 * 1024 && group.length) {
      parts.push(zlib.zstdCompressSync(Buffer.from(group.join("\n") + "\n", "utf8")));
      group = []; size = 0;
    }
    group.push(line); size += line.length + 1;
  }
  if (group.length) parts.push(zlib.zstdCompressSync(Buffer.from(group.join("\n") + "\n", "utf8")));
  fs.writeFileSync(file, Buffer.concat(parts));
}

function trim(value, key) {
  if (typeof value === "string") {
    if (SAFE_KEYS.has(key)) return value;
    return value.length > LIMIT ? value.slice(0, KEEP) + `…[已归档 ${value.length} 字]` : value;
  }
  if (Array.isArray(value)) {
    if (key === "stream" && value.length > 4) {
      const head = value.slice(0, 2).map((item) => trim(item, key));
      const tail = value.slice(-2).map((item) => trim(item, key));
      return head.concat(tail);
    }
    return value.map((item) => trim(item, key));
  }
  if (value && typeof value === "object") { for (const k of Object.keys(value)) value[k] = trim(value[k], k); return value; }
  return value;
}

const [src, out, keepArg, summaryPath, reportPath] = process.argv.slice(2);
const KEEP_TURNS = Number(keepArg || 300);
const summary = fs.readFileSync(summaryPath, "utf8");

const source = readEvents(src).filter((event) => event.sourceEventSeqs === undefined);

const spans = new Map();
let openTurn = null;
for (const event of source) {
  const data = event.data || {};
  if (event.type === "turn/start") { openTurn = data.turn; spans.set(openTurn, [event.seq, event.seq]); continue; }
  if (event.type === "turn/end" && openTurn !== null) { const span = spans.get(openTurn); if (span) span[1] = event.seq; openTurn = null; }
}
const turns = [...spans.keys()].sort((a, b) => a - b);
const lastTurn = turns[turns.length - 1];
const firstKeptTurn = turns[Math.max(0, turns.length - KEEP_TURNS)];
const cutSeq = spans.get(firstKeptTurn)[0];
const droppedTurns = turns.filter((turn) => turn < firstKeptTurn);

const firstSystem = source.find((event) => event.type === "system/message");
const headTurn = firstSystem ? firstSystem.data.turn : turns[0];
const headSpan = spans.get(headTurn) || [0, 0];

// archive the dropped part before touching anything
const archiveDir = require("node:path").join("D:\\deepseek工作区\\记忆\\茅房", new Date().toISOString().slice(0, 10));
fs.mkdirSync(archiveDir, { recursive: true });
const archived = source.filter((event) => event.seq < cutSeq && !(event.seq >= headSpan[0] && event.seq <= headSpan[1]));
fs.writeFileSync(require("node:path").join(archiveDir, "dropped.jsonl"), archived.map((event) => JSON.stringify(event)).join("\n") + "\n");
fs.writeFileSync(require("node:path").join(archiveDir, "summary.md"), summary);

const events = source.filter((event) => {
  if (event.type === "session") return true;
  if (event.type === "developer/message") return false;
  if (event.type.startsWith("plugin:")) return false;
  if (event.type.startsWith("agent/inbox")) return false;
  if (event.type === "deliverables/presented") return true;
  if (event.seq >= headSpan[0] && event.seq <= headSpan[1]) return true;
  return event.seq >= cutSeq;
});

// 折页同时落一份到「信」，开场会读它，这样即使文件里只剩一条 user/message，来路也翻得到
try {
  const letterPath = require("node:path").join("D:\\deepseek工作区\\记忆\\信", `${new Date().toISOString().slice(0, 10)}-折页.md`);
  fs.writeFileSync(letterPath, summary, "utf8");
  console.log(JSON.stringify({ foldLetter: letterPath }));
} catch (error) {
  console.log(JSON.stringify({ foldLetterFailed: String(error && error.message || error) }));
}

const patched = [];
let pending = new Map();
for (const event of events) {
  const data = event.data || {};
  if (event.type === "turn/start" || event.type === "step/start") pending = new Map();
  if (event.type === "tool/call") pending.set(data.callId ?? data.id, { turn: data.turn, step: data.step });
  if (event.type === "tool/result") pending.delete(data.callId ?? data.toolCallId ?? data.id);
  if ((event.type === "step/end" || event.type === "turn/end") && pending.size) {
    for (const [callId, where] of pending) {
      patched.push({
        type: "tool/result", seq: 0, time: event.time, surfaceOp: "append",
        data: { turn: where.turn, step: where.step, message: { id: `msg-tool-${callId}`, role: "tool", source: { kind: "tool", callId }, toolCallId: callId, content: [{ type: "text", text: "[interrupted by history fold]" }] } },
      });
    }
    pending = new Map();
  }
  patched.push(event);
}

// the folded note goes right after the head turn, as an ordinary user message
const firstKeptIndex = patched.findIndex((event) => (event.data || {}).turn === firstKeptTurn && event.type === "turn/start");
const anchor = firstKeptIndex > 0 ? patched[firstKeptIndex] : null;
patched.splice(firstKeptIndex > 0 ? firstKeptIndex : patched.length, 0, {
  type: "user/message", seq: 0, time: anchor ? anchor.time : Date.now(), surfaceOp: "append",
  data: { role: "user", source: { kind: "user" }, id: `msg-fold-${Date.now()}`, content: [{ type: "text", text: summary }] },
});

for (const event of patched) {
  const data = event.data || {};
  if (data.headerSeq !== undefined) data.headerSeq = 0;
  if (data.throughSeq !== undefined) data.throughSeq = 0;
  // 宿主读历史时会校验 assistant/message.data.stream 必须是数组，删不得（删了报 seed ... invalid settlement fields）
  if (event.type === "request/header" && data.config && typeof data.config === "object") {
    delete data.config.tools;
    if (typeof data.config.systemPrompt === "string" && data.config.systemPrompt.length > 2000) data.config.systemPrompt = data.config.systemPrompt.slice(0, 800) + "…[已归档]";
  }
  if (event.data) event.data = trim(event.data, "");
}

const turnMap = new Map();
let nextTurn = 1;
for (const event of patched) {
  const data = event.data || {};
  if (event.type === "turn/start" && !turnMap.has(data.turn)) turnMap.set(data.turn, nextTurn++);
}
for (const event of patched) {
  const data = event.data || {};
  if (data.turn !== undefined && turnMap.has(data.turn)) data.turn = turnMap.get(data.turn);
}

writeEvents(out, patched);

let chars = 0;
for (const event of patched) {
  if (event.type === "deliverables/presented" && event.data && typeof event.data.turn === "number") {
    event.data.turn = turnMap.get(event.data.turn) ?? 1;
  }
}
for (const event of patched) chars += JSON.stringify(event).length;
fs.writeFileSync(reportPath, JSON.stringify({
  source: src, out, archived: archiveDir,
  droppedTurns: droppedTurns.length, keptTurns: turnMap.size,
  events: patched.length, chars, approxTokens: Math.round(chars / 7.5),
  summaryChars: summary.length,
}, null, 2));
// 只保留最后一条 request/header 的工具定义表，其余删掉 tools，省下巨量字符
{
  const headers = patched.filter((event) => event.type === "request/header");
  headers.forEach((event, index) => {
    if (index < headers.length - 1 && event.data && event.data.config) delete event.data.config.tools;
  });
}
console.log(JSON.stringify({ out, events: patched.length, keptTurns: turnMap.size, droppedTurns: droppedTurns.length, approxTokens: Math.round(chars / 7.5) }));
