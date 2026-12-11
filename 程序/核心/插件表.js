// 插件表（2026-12-01）
//
// 干什么：把「可选能力」登记成一条一条，能开关、能看状态、能数出错。
//
// 为什么不在 import 上做文章：
//   静态 import 是启动时一次求值，出错只会在开机那刻，那时候谁也救不了。
//   真正会把进程带走的是「调用时抛错没人接」和「没接住的异步失败」。
//   所以这里给每个能力配一个「安全调用」：出错不往外抛，只记一笔、记日志、返回兜底值。

const 表 = new Map()

/**
 * 登记一个能力。
 * @param {object} 项 { 名, 说明, 开(默认 true), 兜底, 做 }
 */
export function 登记(项) {
  const 名 = String(项?.名 ?? '')
  if (名 === '') throw new Error('能力得有名字')
  const 条 = {
    名,
    说明: String(项?.说明 ?? ''),
    开: 项?.开 !== false,
    兜底: 项?.兜底,
    做: 项?.做,
    出错: 0,
    最后错: '',
    最后错时: 0,
    调用: 0,
  }
  表.set(名, 条)
  return 条
}

/** 开关一个能力（运行期生效，不写盘；要持久化由宿主记配置）。 */
export function 拨(名, 开) {
  const 条 = 表.get(名)
  if (条 === undefined) return false
  条.开 = 开 !== false
  return true
}

export function 有开吗(名) {
  const 条 = 表.get(名)
  return 条 !== undefined && 条.开 === true
}

/** 看全部：给管理页用。 */
export function 看全部() {
  return [...表.values()].map((条) => ({
    名: 条.名,
    说明: 条.说明,
    开: 条.开,
    调用: 条.调用,
    出错: 条.出错,
    最后错: 条.最后错,
    最后错时: 条.最后错时,
  }))
}

/**
 * 安全调用：关了就返回兜底值；出错也不抛，只记一笔。
 * @param {string} 名
 * @param {function} 干活 真正的实现，可能 async
 * @param 记日志 可选，出错时写一行
 */
export async function 用(名, 干活, 记日志) {
  const 条 = 表.get(名)
  if (条 === undefined) return undefined
  if (条.开 !== true) return 条.兜底
  条.调用 += 1
  try {
    return await 干活()
  } catch (e) {
    条.出错 += 1
    条.最后错 = String(e?.message ?? e).slice(0, 200)
    条.最后错时 = Date.now()
    try { 记日志?.('warn', '[' + 名 + '] 出错：' + 条.最后错) } catch { /* 日志本身挂了只能咽下：再往里写会递归 */ }
    return 条.兜底
  }
}
