const fs = require('node:fs');
const p = 'C:\\Users\\孙逸涛\\.dsh\\profiles\\desktop\\node_modules\\dsh-voice-mode\\lib\\index.js';
let t = fs.readFileSync(p, 'utf8');
// 1) 去掉探针行
t = t.replace(/^\s*try \{ __gateLog\.appendFileSync\([^\n]*\n/m, '');
t = t.replace('import * as __gateLog from "node:fs";\n', '');
// 2) 把只认 text-delta 的分支改成同时认 block-end 的整段文字
const start = t.indexOf('      if (chunk.type === "text-delta" && chunk.text) {');
if (start < 0) throw new Error('branch not found');
const endMark = '\n      if (chunk.type === "tool-call-delta"';
const end = t.indexOf(endMark, start);
if (end < 0) throw new Error('end not found');
const replacement = `      const __pushText = (text) => {
        if (!firstTokenBroadcast) {
          firstTokenBroadcast = true;
          broadcast("latency", { sessionId, stage: "first-llm-token" });
          onTurn("agent-speaking");
        }
        for (const s of segmenter.feed(text)) {
          if (!firstSentenceBroadcast) {
            firstSentenceBroadcast = true;
            broadcast("latency", { sessionId, stage: "first-sentence-text" });
          }
          if (speak && !muted()) queue.enqueue(sessionId, s);
        }
      };
      if (chunk.type === "text-delta" && chunk.text) {
        streamedIndexes.add(chunk.index);
        __pushText(chunk.text);
      }
      if (chunk.type === "block-end" && chunk.block && chunk.block.type === "text" && typeof chunk.block.text === "string" && !streamedIndexes.has(chunk.index)) {
        __pushText(chunk.block.text);
      }`;
t = t.slice(0, start) + replacement + t.slice(end);
// 3) 声明 streamedIndexes
const decl = '  try {\n    for await (const chunk of inner) {';
if (!t.includes(decl)) throw new Error('decl anchor missing');
t = t.replace(decl, '  const streamedIndexes = new Set();\n' + decl);
fs.writeFileSync(p, t, 'utf8');
console.log('patched', t.includes('__pushText'), t.includes('streamedIndexes'));
