import fs from "node:fs";

const file = "C:/Users/\u5b59\u9038\u6d9b/.dsh/profiles/desktop/node_modules/@kenz1117/dsh-engram/lib/index.js";
let src = fs.readFileSync(file, "utf8");

const anchor = `\tconst requestText = currentUserRequestText(decision.messages);
\tconst memoryPacket = renderMemoryPacket(text, "turn_start", requestText);`;

if (!src.includes(anchor)) {
  console.log("ANCHOR_MISSING");
  process.exit(1);
}

const insert = `\tconst requestText = currentUserRequestText(decision.messages);
\t{
\t\tconst probe = requestText === void 0 ? "" : String(requestText).trim();
\t\tif (!compacted && probe.length >= 2) {
\t\t\tconst hintLines = [];
\t\t\ttry {
\t\t\t\tconst qv = await queryVectorOf({ embedder }, probe);
\t\t\t\tconst gathered = [];
\t\t\t\tfor (const scopeName of ["user", "project"]) {
\t\t\t\t\tconst scopedStore = await openStore(scopeName);
\t\t\t\t\tconst res = await scopedStore.search({ text: probe, scopes: [scopeName], limit: 3 }, qv);
\t\t\t\t\tfor (const hit of res.hits ?? []) gathered.push(hit);
\t\t\t\t}
\t\t\t\tgathered.sort((a, b) => b.score - a.score);
\t\t\t\tfor (const hit of gathered.slice(0, 3)) {
\t\t\t\t\thintLines.push(\`\${hintLines.length + 1}. [\${hit.record.scope}/\${hit.record.kind}] \${truncateItem(hit.record.content, 90)}（id=\${hit.record.id}）\`);
\t\t\t\t}
\t\t\t} catch (error) {
\t\t\t\t// 宁可少给，也不要因为提示失败拖垮整轮注入
\t\t\t}
\t\t\tif (hintLines.length > 0) {
\t\t\t\ttext = \`\${text}\\n\\n[这句可能用得上，按 id 展开]\\n\${hintLines.join("\\n")}\`;
\t\t\t}
\t\t}
\t}
\tconst memoryPacket = renderMemoryPacket(text, "turn_start", requestText);`;

src = src.replace(anchor, insert);
fs.writeFileSync(file, src, "utf8");
console.log("PATCHED");
