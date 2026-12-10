const fs = require("node:fs");
const p = "C:\\Users\\孙逸涛\\.dsh\\profiles\\desktop\\node_modules\\@kenz1117\\dsh-engram\\lib\\index.js";
fs.copyFileSync(p, p + ".bak-timefetch-20261104");
let s = fs.readFileSync(p, "utf8");

// 1) 时间词先多捞再过滤：limit 小时也能命中
const a1 = '\t\t\tconst limit = parseCountParam(input.limit ?? void 0, "engram_search", "limit", 5, 1, 50);';
if (!s.includes(a1)) { console.log("A1_MISSING"); process.exit(1); }
const n1 = a1 + '\n\t\t\tconst fetchLimit = parseQueryTime(input.query, new Date()) === null ? limit : Math.max(limit * 6, 20);';
s = s.replace(a1, n1);

// 检索时用 fetchLimit
const a2 = "\t\t\t\t\t\tlimit,\n\t\t\t\t\t\t...rooms === void 0 ? {} : { rooms }";
if (!s.includes(a2)) { console.log("A2_MISSING"); process.exit(1); }
s = s.replace(a2, "\t\t\t\t\t\tlimit: fetchLimit,\n\t\t\t\t\t\t...rooms === void 0 ? {} : { rooms }");
const a3 = '\t\t\t\t\thits: results.flatMap((result) => result.hits).sort((a, b) => b.score - a.score).slice(0, limit),';
if (!s.includes(a3)) { console.log("A3_MISSING"); process.exit(1); }
s = s.replace(a3, '\t\t\t\t\thits: results.flatMap((result) => result.hits).sort((a, b) => b.score - a.score).slice(0, fetchLimit),');
const a4 = "\t\t\tlet merged = mergeQueryResults(retrievals, limit, 60, Math.floor(Math.max(0, limit) / Math.max(1, rewrite.queries.length)));";
if (!s.includes(a4)) { console.log("A4_MISSING"); process.exit(1); }
s = s.replace(a4, "\t\t\tlet merged = mergeQueryResults(retrievals, fetchLimit, 60, Math.floor(Math.max(0, fetchLimit) / Math.max(1, rewrite.queries.length)));");

// 时间过滤后按原 limit 截断
const a5 = '\t\t\tconst factNotes = /* @__PURE__ */ new Map();';
if (!s.includes(a5)) { console.log("A5_MISSING"); process.exit(1); }
s = s.replace(a5, "\t\t\tif (merged.length > limit) merged = merged.slice(0, limit);\n" + a5);

// 2) 原话抽屉：时间词不当检索词
const qa = 'const toks = [...new Set(raw)].filter((t) => t.length >= 2).slice(0, 8);';
if (!s.includes(qa)) { console.log("QA_MISSING"); process.exit(1); }
s = s.replace(qa, 'const STOP_TIME = ["昨天","今天","前天","大前天","最近","上周","这周","上个月","刚才","之前"];\n\t\tconst toks = [...new Set(raw)].filter((t) => t.length >= 2 && !STOP_TIME.includes(t)).slice(0, 8);');

fs.writeFileSync(p, s, "utf8");
console.log("PATCHED3");
