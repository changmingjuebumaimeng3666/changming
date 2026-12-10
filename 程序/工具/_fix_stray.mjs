import { readFileSync, writeFileSync } from "node:fs";
const P = "C:\\Users\\孙逸涛\\.dsh\\profiles\\desktop\\node_modules\\@kenz1117\\dsh-engram\\lib\\index.js";
let s = readFileSync(P, "utf8");
const bad = "\t\tasync search(query, queryVector) {\n\t\t\t// ROOM_SWEEP: 盲搜兜底。不指定房间时，第一遍可能被截断而漏掉某些房间；\n\t\t// 这里按房间各捞一条补进来，候选合起来按语义相似度重排（没有向量就按原分）。\n\t\tasync search(query, queryVector) {";
const good = "\t\tasync search(query, queryVector) {\n\t\t\t// ROOM_SWEEP: 盲搜兜底。不指定房间时，第一遍可能被截断而漏掉某些房间；\n\t\t\t// 这里按房间各捞一条补进来，候选合起来按语义相似度重排（没有向量就按原分）。";
const n = s.split(bad).length - 1;
console.log("bad patterns=" + n);
if (n === 1) { s = s.replace(bad, good); writeFileSync(P, s, "utf8"); console.log("fixed"); }
else { console.log("no change"); }
