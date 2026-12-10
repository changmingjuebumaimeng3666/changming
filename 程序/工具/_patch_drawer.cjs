const fs = require("node:fs");
const p = "C:\\Users\\孙逸涛\\.dsh\\profiles\\desktop\\node_modules\\@kenz1117\\dsh-engram\\lib\\index.js";
fs.copyFileSync(p, p + ".bak-drawer-20261104");
let s = fs.readFileSync(p, "utf8");

const fnAnchor = "\t} catch {\n\t\treturn [];\n\t}\n}\n\tconst search = defineTool({";
if (!s.includes(fnAnchor)) { console.log("ANCHOR_FN_MISSING"); process.exit(1); }
const fn = `\t} catch {\n\t\treturn [];\n\t}\n}\nfunction quotesDrawer(query) {\n\ttry {\n\t\tconst toks = (query.match(/[\\u4e00-\\u9fa5]{2,}|[A-Za-z]{3,}|\\d{2,}/g) || []).slice(0, 6);\n\t\tif (toks.length === 0) return [];\n\t\tconst hits = [];\n\t\tfor (let i = 0; i < 6; i += 1) {\n\t\t\tconst day = dayOf(new Date(Date.now() - i * 864e5));\n\t\t\tconst file = QUOTE_DIR + "\\\\" + day + ".md";\n\t\t\tif (!existsSync(file)) continue;\n\t\t\tconst lines = readFileSync(file, "utf8").split("\\n");\n\t\t\tfor (const line of lines) {\n\t\t\t\tconst m = line.match(/^-\\s*(\\d{2}):(\\d{2})（[^）]*）(.+)$/);\n\t\t\t\tif (!m) continue;\n\t\t\t\tif (!toks.some((t) => m[3].includes(t))) continue;\n\t\t\t\thits.push(day + " " + m[1] + ":" + m[2] + " " + truncateItem(m[3], 80));\n\t\t\t\tif (hits.length >= 3) return hits;\n\t\t\t}\n\t\t}\n\t\treturn hits;\n\t} catch {\n\t\treturn [];\n\t}\n}\n\tconst search = defineTool({`;
s = s.replace(fnAnchor, fn);

const bodyAnchor = "\t\t\tconst factNotes = /* @__PURE__ */ new Map();";
if (!s.includes(bodyAnchor)) { console.log("ANCHOR_BODY_MISSING"); process.exit(1); }
const body = `\t\t\tconst drawer = quotesDrawer(input.query);\n\t\t\tconst drawerNote = drawer.length === 0 ? "" : "[原话抽屉] 最近的原话里翻到这几句：\\n" + drawer.map((t, i) => (i + 1) + ". " + t).join("\\n") + "\\n";\n\t\t\tconst factNotes = /* @__PURE__ */ new Map();`;
s = s.replace(bodyAnchor, body);

const tplAnchor = "${prefix}${roomNote}${asOfNote}${timeNote}${lines.join(\"\\n\")";
if (!s.includes(tplAnchor)) { console.log("ANCHOR_TPL_MISSING"); process.exit(1); }
s = s.replace(tplAnchor, "${prefix}${roomNote}${asOfNote}${timeNote}${drawerNote}${lines.join(\"\\n\")");

fs.writeFileSync(p, s, "utf8");
console.log("PATCHED");
