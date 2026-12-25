// 原生会话（2026-11-29）
// 长得跟 DSH 的 session 一样：七个成员，一百多处调用点一行不用改。
// 两条规矩：事件全留（账本）；surface 只是视图（压缩只改视图）。
// 一条纪律：先算好表层怎么变，再落地——被拒绝的 append 不许留下半个事件。

export class 原生会话 {
  #id
  #seq = 0
  #events = []
  #bySeq = new Map()
  #nodes = []
  #header = { config: {} }

  constructor(id) {
    this.#id = id ?? `s-${Date.now().toString(36)}`
  }

  get id() { return this.#id }
  get seq() { return this.#seq }
  get surface() { return { nodes: [...this.#nodes] } }

  /**
   * 追加一条事件。opts.surfaceOp 决定它怎么进表层；先验后落，失败不留痕。
   * opts.seq（2026-12-12）：回放账本时按原来的编号落。
   *   账本里要是缺了行（坏行、或者被手动剪掉一段），不按原编号落的话，
   *   后面每一条都会整体错位，压缩的 replace 就找不到目标、那个会话再也压不动。
   *   指定值必须比当前 seq 大（保证递增、不撞号），否则退回自增。
   */
  append(type, data, opts = {}) {
    const op = opts?.surfaceOp
    const 指定 = Number.isInteger(opts?.seq) ? Number(opts.seq) : null
    const nextSeq = 指定 !== null && 指定 > this.#seq ? 指定 : this.#seq + 1
    let nextNodes

    if (op === undefined || op.op === 'append') {
      nextNodes = [...this.#nodes, nextSeq]
    } else if (op.op === 'replace') {
      const start = this.#nodes.indexOf(op.startSeq)
      const end = this.#nodes.indexOf(op.endSeq)
      if (start < 0 || end < start) {
        throw new Error(`surfaceOp replace: ${op.startSeq}–${op.endSeq} 不在表层里`)
      }
      nextNodes = [...this.#nodes]
      nextNodes.splice(start, end - start + 1, nextSeq)
    } else if (op.op === 'drop') {
      // 从表层里拿掉几条（账本一条不删，回放还在）。用户要的「删掉哪条就删哪条」。
      const 去 = new Set((Array.isArray(op.seqs) ? op.seqs : [op.seq]).map((x) => Number(x)))
      const 留 = this.#nodes.filter((s) => !去.has(s))
      if (留.length === this.#nodes.length) {
        throw new Error('surfaceOp drop: 这几条不在表层里')
      }
      // 新事件自己也不进表层，这一条只是留个痕
      nextNodes = 留
    } else if (op.op === 'none') {
      // 只进账本、不进表层（待压区间、摘要稿这类内部状态用；重启回放时也不会改表层）。
      nextNodes = [...this.#nodes]
    } else {
      throw new Error(`surfaceOp: 不认识的 op「${op.op}」`)
    }

    const event = { seq: nextSeq, type, data, time: Number(opts?.time) || Date.now() }
    // 把表层操作用随事件存下来（2026-12-02）：不存的话，重启回放会把压掉的段
    // 全当「追加」加回表层，压缩就白干了。DSH 的做法也是把操作记进事件里。
    if (op !== undefined) event.surfaceOp = op
    this.#seq = nextSeq
    this.#events.push(event)
    this.#bySeq.set(nextSeq, event)
    this.#nodes = nextNodes
    return event
  }

  eventAt(seq) {
    return this.#bySeq.get(seq)
  }

  requestHeader() {
    return this.#header
  }

  setHeader(header) {
    this.#header = header ?? { config: {} }
  }

  toolHistory() {
    return []
  }

  /** 账本：全部事件（只读副本，调试用）。 */
  allEvents() {
    return [...this.#events]
  }

  /** 表层里的全部事件（按 seq 顺序）。 */
  surfaceEvents() {
    return this.#nodes.map((s) => this.#bySeq.get(s)).filter((e) => e !== undefined)
  }
}
