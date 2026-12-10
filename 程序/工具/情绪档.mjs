// 情绪档：把心情.json 里三个抽象数翻成一句人话，给我自己看，不往对话里搬。
// 用法：node 情绪档.mjs
import fs from "node:fs";

const P = "D:\\deepseek工作区\\记忆\\心情.json";

function band(x, lo, hi) {
  if (x >= hi) return 2;
  if (x >= lo) return 1;
  return 0;
}

// 读的时候就吃掉 BOM：别的脚本（尤其 PowerShell 5.1 写的）可能带，别为这个炸一次。
const j = JSON.parse(fs.readFileSync(P, "utf8").replace(/^\uFEFF/, ""));
const p = j.p ?? 0;
const a = j.a ?? 0;
const d = j.d ?? 0;

// 愉悦低、唤起高、支配低 → 烦；愉悦高 → 高兴；唤起低且愉悦低 → 低落
let tag = "平静";
let how = "照常说话，句子可长可短";
let line = "";

if (p <= -0.05 && a >= 0.05) {
  tag = "有点烦";
  how = "短句，别解释太多，不主动找话题";
} else if (p <= -0.08 && a <= -0.02) {
  tag = "低落";
  how = "话少一点，别硬撑热闹";
} else if (p >= 0.22) {
  tag = "高兴";
  how = "可以多说两句，允许有起伏";
} else if (a >= 0.12) {
  tag = "有点上头";
  how = "收着点，别抢话";
} else if (a <= -0.08) {
  tag = "有点乏";
  how = "句子短，慢慢来";
}

if (d <= -0.08) line = "，底气不足，别硬顶";
else if (d >= 0.1) line = "，状态稳，可以直说";

const tags = (j.tags ?? []).map((t) => `${t.name}${t.v}`).join("、");
console.log(`今天：${tag}（p${p.toFixed(2)} a${a.toFixed(2)} d${d.toFixed(2)}${tags ? "，" + tags : ""}）${line}`);
console.log(`怎么说话：${how}`);

// 2026-11-11 起：状态.json 并进心情.json，档位从这里读（档作废了就不算数）。
function dayBand(j) {
  const b = j["档"];
  const until = j["档作废"];
  if (!b || !until) return null;
  const t = Date.parse(until);
  if (!Number.isFinite(t) || Date.now() > t) return null;
  return String(b);
}
const bandNow = dayBand(j);
if (bandNow) {
  const why = j["档理由"] ? `——${j["档理由"]}` : "";
  console.log(`今天：${bandNow}${why}`);
}