// 消息块的重排（2026-12-13）
//
// 一轮里，消息的 parts 由两类东西组成：
//   · 流里来的（text / think / tool）——每收一次流就整体换一份新的；
//   · 别处塞进来的（approval 审批卡、note 提示、heartbeat 心跳标记）——各有各的位置。
//
// 以前重排的时候，把「别处塞进来的」全推到末尾。结果：审批卡插在工具卡下面，
// 长命接着说话、再收一次流，那张卡就被挤到消息最末尾——
// 老大看着像「卡飘走了、还多了一张」（2026-12-13 老大重启后实测）。
//
// 现在只换该换的：流里来的三类按顺序就地替换，别处的留在原来的位置。

/** 这三类是流里来的，每次收流整体换新的。 */
export const 流块类 = new Set(['text', 'think', 'tool'])

/**
 * 用新的流块替换旧的位置，其余块原样不动。
 * @param {Array<object>} 旧的 现在的 parts
 * @param {Array<object>} 块们 这一次的流块快照（累积的）
 * @returns {Array<object>} 新的 parts
 */
export function 换流块(旧的, 块们) {
  const 旧们 = Array.isArray(旧的) ? 旧的 : []
  const 新们 = Array.isArray(块们) ? 块们 : []
  let i = 0
  const 出 = 旧们.map((x) => {
    if (!流块类.has(x?.type)) return x
    return 新们[i++] ?? x
  })
  // 新块比旧的多（这一段刚出来的）→ 接在后面
  if (i < 新们.length) 出.push(...新们.slice(i))
  return 出
}
