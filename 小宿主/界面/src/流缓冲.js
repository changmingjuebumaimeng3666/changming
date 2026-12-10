// 流式缓冲（2026-12-02）：正文不直接进 React state。
// 社区的共识是「网络层驱动渲染 = 一秒排几十次」。这里先把增量攒在外面，
// 一帧（rAF）只通知一次；只有正在写的那一条订阅它，别的消息一条都不重渲染。
const 听们 = new Set()
let 正文 = ''
let 思考 = ''
// 已取走的长度（2026-12-03）：以前「取走」会把缓冲清空，
// 于是正在写的尾巴每冲一次就归零、又从第一个字重新长——看着就是开头闪。
let 已取文 = 0
let 已取思 = 0
let 排了 = false

const 通知 = () => {
  排了 = false
  for (const f of 听们) {
    try { f() } catch {}
  }
}

// 一帧一次太密：字越多，每帧解析 markdown 越贵，出字就卡（2026-12-03）
// 改成 120 毫秒一批，肉眼几乎看不出差别，解析次数少一个数量级。
// 照 DSH（2026-12-03）：连等三个动画帧再发一次，约 50 毫秒一批。
// 比 120 毫秒定时器跟手，又比每个字发一次省两个数量级。
const 排一次 = () => {
  if (排了) return
  排了 = true
  const 帧 = typeof requestAnimationFrame === 'function'
    ? (fn) => requestAnimationFrame(fn)
    : (fn) => setTimeout(fn, 16)
  帧(() => 帧(() => 帧(() => 通知())))
}

export const 流 = {
  订阅(f) {
    听们.add(f)
    return () => 听们.delete(f)
  },
  快照() {
    return 正文
  },
  思考快照() {
    return 思考
  },
  写文(增量) {
    if (增量) { 正文 += String(增量); 排一次() }
  },
  写思(增量) {
    if (增量) { 思考 += String(增量); 排一次() }
  },
  清空() {
    正文 = ''
    思考 = ''
    已取文 = 0
    已取思 = 0
  },
  取走() {
    // 只返回「还没交给消息体的那一段」，全量留着给尾巴显示
    const 文块 = 正文.slice(已取文)
    const 思块 = 思考.slice(已取思)
    已取文 = 正文.length
    已取思 = 思考.length
    return { 正文: 文块, 思考: 思块 }
  },
}
