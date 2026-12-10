import fs from "node:fs";

const P = "C:/Users/孙逸涛/.dsh/profiles/desktop/node_modules/@kenz1117/dsh-engram/lib/index.js";
const BAK = P + ".bak-affectnote-20261109";

let src = fs.readFileSync(P, "utf8");
if (!fs.existsSync(BAK)) fs.writeFileSync(BAK, src);

const edits = [];

edits.push([
  "\tconst stampAffect = (db, nodeId, content) => {",
  "\tconst stampAffect = (db, nodeId, content, extraNote) => {",
]);

edits.push([
  `\t\tdb.prepare("INSERT OR REPLACE INTO memory_affect (node_id, p, a, d, energy, salience, stamped_at, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
\t\t\t.run(nodeId, pNum, aNum, dNum, energy, computeSalience(String(content ?? "")), new Date().toISOString(), affectNoteOf(mood, pNum, aNum, dNum, energy));`,
  `\t\tconst baseNote = affectNoteOf(mood, pNum, aNum, dNum, energy);
\t\tconst extra = typeof extraNote === "string" ? extraNote.trim().slice(0, 24) : "";
\t\tdb.prepare("INSERT OR REPLACE INTO memory_affect (node_id, p, a, d, energy, salience, stamped_at, note) VALUES (?, ?, ?, ?, ?, ?, ?, ?)")
\t\t\t.run(nodeId, pNum, aNum, dNum, energy, computeSalience(String(content ?? "")), new Date().toISOString(), extra === "" ? baseNote : baseNote + "｜" + extra);`,
]);

edits.push([
  "\t\t\tstampAffect(db, id, content);",
  "\t\t\tstampAffect(db, id, content, input.affect_note ?? input.affectNote);",
]);

edits.push([
  `\t\t\tcontent: {
\t\t\t\ttype: "string",
\t\t\t\tdescription: message("tool.saveContentDescription")
\t\t\t},
\t\t\tkind: {
\t\t\t\ttype: "string",
\t\t\t\tenum: [...KINDS],`,
  `\t\t\tcontent: {
\t\t\t\ttype: "string",
\t\t\t\tdescription: message("tool.saveContentDescription")
\t\t\t},
\t\t\taffect_note: {
\t\t\t\ttype: "string",
\t\t\t\tdescription: "可选：记下当时是怎么说这句的（如「冷着说」「赶着说」「轻声」），十几个字，睡醒后靠它想起语气"
\t\t\t},
\t\t\tkind: {
\t\t\t\ttype: "string",
\t\t\t\tenum: [...KINDS],`,
]);

edits.push([
  `\t\t\tcontent: {
\t\t\t\ttype: "string",
\t\t\t\trequired: true,
\t\t\t\tdescription: message("tool.updateContentDescription")
\t\t\t},`,
  `\t\t\tcontent: {
\t\t\t\ttype: "string",
\t\t\t\trequired: true,
\t\t\t\tdescription: message("tool.updateContentDescription")
\t\t\t},
\t\t\taffect_note: {
\t\t\t\ttype: "string",
\t\t\t\tdescription: "可选：记下当时是怎么说这句的（如「冷着说」「赶着说」「轻声」），十几个字，睡醒后靠它想起语气"
\t\t\t},`,
]);

edits.push([
  `\t\t\t\tid: input.id,
\t\t\t\tscope,
\t\t\t\tcontent: input.content,
\t\t\t\t...input.kind === void 0 ? {} : { kind: input.kind },`,
  `\t\t\t\tid: input.id,
\t\t\t\tscope,
\t\t\t\tcontent: input.content,
\t\t\t\t...input.affect_note === void 0 ? {} : { affect_note: input.affect_note },
\t\t\t\t...input.kind === void 0 ? {} : { kind: input.kind },`,
]);

let failed = [];
for (const [from, to] of edits) {
  const count = src.split(from).length - 1;
  if (count !== 1) {
    failed.push({ from: from.slice(0, 60), count });
    continue;
  }
  src = src.replace(from, to);
}

if (failed.length > 0) {
  console.log(JSON.stringify({ ok: false, failed }, null, 2));
  process.exit(1);
}

fs.writeFileSync(P, src, "utf8");
console.log(JSON.stringify({ ok: true, bytes: Buffer.byteLength(src) }));
