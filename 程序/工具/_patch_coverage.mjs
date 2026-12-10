// 补丁 B：FTS 那一路的打分加上「词覆盖率 + 常见词降权」
// 1) 在 ftsMatchExpression 之后插入 QUERY_STOP / queryFeatures / coverageScore
// 2) searchOnce 里 FTS 命中的 score 乘上覆盖率因子
// 只动这两处，别的地方不碰。
import { readFileSync, writeFileSync, existsSync, copyFileSync } from "node:fs";

const P = "C:\\Users\\孙逸涛\\.dsh\\profiles\\desktop\\node_modules\\@kenz1117\\dsh-engram\\lib\\index.js";
const BAK = P + ".bak-coverage-20261105";
let src = readFileSync(P, "utf8");

if (src.includes("QUERY_STOP")) {
  console.log("already patched");
  process.exit(0);
}

const anchor = `function ftsMatchExpression(text) {`;
if (src.split(anchor).length - 1 !== 1) {
  console.log("anchor missing");
  process.exit(1);
}

const HELPERS = `/** 检索用的常见词：两个字的中文虚词/高频组合，撞上它们不算数（补丁 B）。 */
const QUERY_STOP = new Set(["的", "了", "是", "在", "和", "有", "我", "你", "他", "她", "它", "这", "那", "就", "也", "都", "不", "吗", "呢", "吧", "啊", "个", "上", "中", "下", "要", "会", "能", "说", "到", "把", "被", "给", "对", "与", "及", "很", "还", "又", "再", "但", "而", "什么", "怎么", "一下", "一个", "我们", "你们", "他们", "可以", "现在", "时候", "因为", "所以", "但是", "如果", "然后", "已经", "这个", "那个", "还是", "没有", "不是", "就是", "什么"]);
/** 把查询切成带权词元；常见词丢掉，长词（英文/数字）加权。 */
function queryFeatures(text) {
	const seen = /* @__PURE__ */ new Set();
	const out = [];
	for (const token of tokenizeForFts(text).split(" ")) {
		if (token === "" || seen.has(token)) continue;
		seen.add(token);
		if (QUERY_STOP.has(token)) continue;
		out.push({
			t: token,
			w: token.length >= 3 ? 2 : 1
		});
	}
	return out;
}
/** 覆盖率：命中的不同词元权重之和 / 全部权重之和（0~1）。 */
function coverageScore(features, content) {
	if (features.length === 0) return 1;
	const hay = String(content ?? "").toLowerCase();
	let total = 0;
	let hit = 0;
	for (const f of features) {
		total += f.w;
		if (hay.includes(f.t)) hit += f.w;
	}
	return total === 0 ? 1 : hit / total;
}
`;

src = src.replace(anchor, HELPERS + anchor);

const oldScore = `			if (match !== void 0) ftsSearch(match, query.scopes, query.rooms).forEach((row, index) => {
				scores.set(row.id, {
					score: 1 / (RRF_K + index + 1),
					via: "fts"
				});
			});`;

const newScore = `			const feats = match === void 0 ? [] : queryFeatures(query.text);
			if (match !== void 0) ftsSearch(match, query.scopes, query.rooms).forEach((row, index) => {
				let cov = 1;
				try {
					cov = coverageScore(feats, row.content);
				} catch (error) {
					cov = 1;
				}
				scores.set(row.id, {
					score: 1 / (RRF_K + index + 1) * (0.35 + 1.3 * cov),
					via: "fts"
				});
			});`;

const n = src.split(oldScore).length - 1;
console.log("score block count=" + n);
if (n !== 1) { console.log("abort, no write"); process.exit(1); }
src = src.replace(oldScore, newScore);

if (!existsSync(BAK)) copyFileSync(P, BAK);
writeFileSync(P, src, "utf8");
console.log("patched: QUERY_STOP=" + (src.split("QUERY_STOP").length - 1) + " coverageScore=" + (src.split("coverageScore").length - 1));
