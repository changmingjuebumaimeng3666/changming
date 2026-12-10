// 提问（2026-11-30）
//
// 工具里要问老大一句，就走这儿：把问题送到页面，等回答。
// 跟审批是同一条通道（挂起 → 弹框 → 回话），只是审批问「许不许」，这儿问「是什么」。
//
// 什么时候该问（写进工具用法里）：
//   几个选项各有利弊、选错了代价大，才问。能自己判断的就别问，问了是打断人。

/** 谁负责把问题送出去。宿主建根时接上；没接就是没人可问。 */
let 问答器 = null

export function 设问答(器) {
  问答器 = typeof 器 === 'function' ? 器 : null
}

export function 有问答() {
  return 问答器 !== null
}

/**
 * 问老大一句。
 * @param {object} 请求 { 问题, 选项们, 允许自由回答 }
 * @returns {Promise<{ok:boolean, 答案?:string, 错误?:string}>}
 */
export async function 问老大(请求) {
  const 问题 = String(请求?.问题 ?? '').trim()
  if (问题 === '') return { ok: false, 错误: '问题不能是空的' }
  if (问答器 === null) return { ok: false, 错误: '现在没人在线，问不了（等老大在的时候再问）' }
  try {
    const 答 = await 问答器({
      问题,
      选项们: Array.isArray(请求?.选项们) ? 请求.选项们.map(String).slice(0, 6) : [],
      允许自由回答: 请求?.允许自由回答 === true,
    })
    if (答 === null || 答 === undefined || 答 === '') return { ok: false, 错误: '老大没答（关掉了或者超时了）' }
    return { ok: true, 答案: String(答) }
  } catch (e) {
    return { ok: false, 错误: String(e?.message ?? e) }
  }
}
