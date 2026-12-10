// 提示词装配（2026-11-30）
// 照 DSH 的路子：不手拼字符串，分成「稳定段落」和「动态注入」两种贡献，
// 每种都有名字和顺序。这样页面能说清这一轮到底注入了什么，也方便以后插件往里加。

/** 一段：稳定的系统段落（改得少，放最前面吃缓存）。 */
const 段落表 = []
/** 一段：每轮变的注入（放尾部，跟正文一起）。 */
const 注入表 = []

/**
 * 加一段稳定段落。
 * @param {object} 项 { 名, 序, 文本 } —— 序小的在前
 * @returns {function} 撤销函数
 */
export function 加段落(项) {
  return 加进(段落表, 项)
}

/**
 * 加一段动态注入。
 * @param {object} 项 { 名, 序, 文本 }
 * @returns {function} 撤销函数
 */
export function 加注入(项) {
  return 加进(注入表, 项)
}

function 加进(表, 项) {
  const 名 = String(项?.名 ?? '')
  if (名 === '') throw new Error('每一段都得有名字')
  const 行 = {
    名,
    序: Number(项?.序) || 100,
    文本: String(项?.文本 ?? ''),
  }
  表.push(行)
  return () => {
    const i = 表.indexOf(行)
    if (i >= 0) 表.splice(i, 1)
  }
}

function 排好(表) {
  return [...表].sort((a, b) => a.序 - b.序 || String(a.名).localeCompare(String(b.名)))
}

/** 清掉所有临时加的（每轮开始前清一次，避免越积越多）。 */
export function 清空() {
  段落表.length = 0
  注入表.length = 0
}

/**
 * 装配这一轮的提示词。
 * @returns {{ 稳定: string, 动态: string, 清单: Array<{类:string,名:string,字:number}> }}
 */
export function 装配() {
  const 段 = 排好(段落表).filter((x) => x.文本.trim() !== '')
  const 注 = 排好(注入表).filter((x) => x.文本.trim() !== '')
  const 稳定 = 段.map((x) => x.文本).join('\n\n')
  const 动态 = 注.map((x) => x.文本).join('\n\n')
  // 清单带正文（截断到两千字），页面上能展开看这一轮到底塞了什么
  const 条 = (类, x) => ({ 类, 名: x.名, 字: x.文本.length, 文本: x.文本.slice(0, 2000) })
  const 清单 = [
    ...段.map((x) => 条('段落', x)),
    ...注.map((x) => 条('注入', x)),
  ]
  return { 稳定, 动态, 清单 }
}

/** 只看清单（给页面用，不用拼文本）。 */
export function 清单() {
  return 装配().清单
}
