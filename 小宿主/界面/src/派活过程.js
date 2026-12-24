// 派活过程（2026-12-24）：子代理在干什么，按「主脑那次工具调用的编号」归组。
//
// 为什么要有：派活之后是黑箱——子代理调了什么工具、走到第几步，全在子根里，
// 前端只有一张静态委派卡。后端早就在推 kind:'agent' 和子代理内部的事件了，
// 前端以前收到就丢（发送.js 里没有分支）。
//
// 为什么放仓里、不挂在 part 上：流块每次收流都整体换一份新的（消息块.js），
// 挂在 part 上的东西下一帧就没了。仓按调用编号存，渲染时再取。
//
// 纯数据、不引 React，能直接进 node --test。

/** 编号 → { 状态, 任务, 结果, 错误, 步们, 工具们 } */
const 仓 = new Map()
const 最多留 = 200
const 工具上限 = 60
const 工具事件 = new Set(['tool', 'tool结果', 'tool进度'])

function 条(id) {
  const 号 = String(id ?? '')
  if (号 === '') return null
  let t = 仓.get(号)
  if (t === undefined) {
    t = { 状态: '', 任务: '', 结果: '', 错误: '', 步们: [], 工具们: [] }
    仓.set(号, t)
    // 别让它无限长：满了就把最老的踢掉（Map 保序）
    if (仓.size > 最多留) 仓.delete(仓.keys().next().value)
  }
  return t
}

/** 派活生命周期（后端 kind:'agent'）：开始 / 收工 / 出错。 */
export function 记派活(id, 事件) {
  const t = 条(id)
  if (t === null) return null
  t.状态 = String(事件?.状态 ?? '')
  if (typeof 事件?.任务 === 'string' && 事件.任务 !== '') t.任务 = 事件.任务
  if (typeof 事件?.结果 === 'string') t.结果 = 事件.结果
  if (typeof 事件?.错误 === 'string') t.错误 = 事件.错误
  return t
}

/**
 * 子代理内部的事件（带 源 字段）：工具 / 工具结果 / 工具进度 / 目标步。
 * 别的（正文、思考）一律不收——正文留在子代理那里只回摘要，是子代理的设计本意。
 */
export function 记子事件(id, 事件) {
  const t = 条(id)
  if (t === null) return null
  const kind = String(事件?.kind ?? '')

  if (kind === '目标步') {
    const 阶段 = String(事件?.阶段 ?? '')
    if (阶段 === '计划') {
      t.步们 = (Array.isArray(事件?.步骤们) ? 事件.步骤们 : []).map((s, i) => ({ 序: i + 1, 步: String(s ?? ''), 状态: '', 摘要: '' }))
      return t
    }
    const 序 = Number(事件?.序 ?? 0)
    let 行 = t.步们.find((x) => x.序 === 序)
    if (!行) {
      行 = { 序, 步: String(事件?.步 ?? ''), 状态: '', 摘要: '' }
      t.步们.push(行)
      t.步们.sort((a, b) => a.序 - b.序)
    }
    if (阶段 === '开始') 行.状态 = '跑着'
    if (阶段 === '完成') {
      行.状态 = '完成'
      行.摘要 = String(事件?.摘要 ?? '')
    }
    // 没做成（2026-12-24）：这一步的验收员否决了。不能跟「完成」画成一个样——
    // 卡上打勾而实际没成，比不显示更糟。
    if (阶段 === '没做成') {
      行.状态 = '没做成'
      行.摘要 = String(事件?.摘要 ?? '')
    }
    return t
  }

  if (!工具事件.has(kind)) return t

  // 子代理自己的调用编号在 子id 里：父循环的进度包装会把 id 覆盖成父的那一个
  const 子id = String(事件?.子id ?? '')
  const 名 = String(事件?.名 ?? '')
  let 行 = 子id === '' ? null : t.工具们.find((x) => x.id === 子id)
  if (!行) {
    行 = { id: 子id, 名, 参: '', 态: '跑着', 失败: false }
    t.工具们.push(行)
    if (t.工具们.length > 工具上限) t.工具们.shift()
  }
  if (kind === 'tool') {
    if (名 !== '') 行.名 = 名
    行.参 = String(事件?.参 ?? '')
    行.态 = '跑着'
  } else if (kind === 'tool结果') {
    行.态 = '完成'
    行.失败 = 事件?.失败 === true
  } else if (kind === 'tool进度') {
    行.态 = '跑着'
  }
  return t
}

/** 读某个派活的过程；没有回 null。 */
export function 读过程(id) {
  const 号 = String(id ?? '')
  return 号 === '' ? null : (仓.get(号) ?? null)
}

/** 清空（测试用）。 */
export function 清过程() {
  仓.clear()
}