// 一次性补丁：engram 盲搜兜底——不指定房间时，按房间再捞一遍（房间扫荡 ROOM_SWEEP）
// 用法：node _patch_roomsweep.mjs        （写回失败时用提权跑）
import { readFileSync, writeFileSync, copyFileSync, existsSync } from "node:fs";

const P = "C:\\Users\\孙逸涛\\.dsh\\profiles\\desktop\\node_modules\\@kenz1117\\dsh-engram\\lib\\index.js";
const BAK = P + ".bak-roomsweep-20261105";

let src = readFileSync(P, "utf8");
if (src.includes("ROOM_SWEEP")) {
  console.log("already patched");
  process.exit(0);
}
const TARGET = "async search(query, queryVector) {";
const hits = src.split(TARGET).length - 1;
if (hits !== 1) {
  console.log("target count " + hits + " -> abort");
  process.exit(1);
}

const WRAPPER = `async search(query, queryVector) {
			// ROOM_SWEEP: 盲搜兜底。不指定房间时，第一遍可能被截断而漏掉某些房间；
			// 这里再按房间各捞一条补进来（每条打折），最后合并排序。
			const first = await this.searchOnce(query, queryVector);
			const hasRooms = Array.isArray(query.rooms) && query.rooms.length > 0;
			if (hasRooms) return first;
			try {
				const rooms = sqlSlotCounts.all().map((r) => r.room).filter((r) => typeof r === "string" && r.length > 0).slice(0, 60);
				if (rooms.length === 0) return first;
				const merged = /* @__PURE__ */ new Map();
				for (const h of first.hits) merged.set(h.record.id, h);
				let degraded = first.degraded;
				for (const room of rooms) {
					const part = await this.searchOnce({
						...query,
						rooms: [room],
						limit: 1
					}, queryVector);
					if (part.degraded) degraded = true;
					for (const h of part.hits) {
						const prev = merged.get(h.record.id);
						const score = h.score * 0.55;
						if (prev === void 0 || score > prev.score) merged.set(h.record.id, {
							...h,
							score
						});
					}
				}
				const limit = query.limit ?? 5;
				const out = [...merged.values()].sort((a, b) => b.score - a.score).slice(0, limit);
				return {
					hits: out,
					degraded
				};
			} catch (error) {
				return first;
			}
		},
		async searchOnce(query, queryVector) {`;

src = src.replace(TARGET, WRAPPER);
if (!existsSync(BAK)) copyFileSync(P, BAK);
writeFileSync(P, src, "utf8");
console.log("patched, ROOM_SWEEP=" + (src.split("ROOM_SWEEP").length - 1) + " searchOnce=" + (src.split("async searchOnce(").length - 1));
