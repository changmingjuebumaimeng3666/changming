// 把库里已有的「说法」抄进 jsonl，给检索用
import { DatabaseSync } from "node:sqlite";
import { readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { 静默 } from '../核心/日志.js'

const ROOT = "C:/Users/孙逸涛/.dsh/engram";
const OUT = "D:/deepseek工作区/记忆/说法.jsonl";

const lines = [];
for (const f of readdirSync(ROOT).filter((x) => x.endsWith(".db"))) {
  let conn;
  try {
    conn = new DatabaseSync(join(ROOT, f), { readOnly: true });
    const has = conn.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='memory_affect'").get();
    if (!has) continue;
    for (const r of conn.prepare("SELECT node_id, note FROM memory_affect").all()) {
      if (typeof r.note === "string" && r.note.trim() !== "") lines.push(JSON.stringify({ id: String(r.node_id), note: r.note.trim() }));
    }
  } catch (e) {
    console.error("skip", f, e.message);
  } finally {
    try { conn?.close(); } catch (e) { 静默(e, '说法导出') }
  }
}
writeFileSync(OUT, lines.join("\n") + "\n", "utf8");
console.log("wrote", lines.length, "notes");
