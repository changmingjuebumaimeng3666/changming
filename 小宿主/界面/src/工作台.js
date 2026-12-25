// 工作台页签模型（2026-12-25 · M0）
//
// 右侧原来的「预览面板」升级成工作台：一个地方多个页签，交付、文件、浏览器、审查都在这儿看。
// 这里只管页签的纯逻辑（开/关/切换/去重/上限/序列化），不碰 React、不碰 DOM，能直接进 node --test。
export const 页签上限 = 8

export function 空态() {
  return { 页签们: [], 当前: null, 序: 0 }
}

/** 同一个东西的判重键：文件按路径，浏览器按地址，审查按路径 + 基准。 */
export function 键(项) {
  const 类 = String(项?.类 ?? '文件')
  if (类 === '浏览器') return 类 + ':' + String(项?.地址 ?? '')
  if (类 === '审查') return 类 + ':' + String(项?.路径 ?? '') + ':' + String(项?.基准 ?? '')
  return 类 + ':' + String(项?.路径 ?? '')
}

function 规整(态) {
  const 旧 = 态 !== null && typeof 态 === 'object' ? 态 : {}
  const 页签们 = Array.isArray(旧.页签们) ? 旧.页签们 : []
  const 当前 = 页签们.some((x) => x?.id === 旧.当前) ? 旧.当前 : (页签们[0]?.id ?? null)
  return { 页签们, 当前, 序: Number.isFinite(Number(旧.序)) ? Number(旧.序) : 页签们.length }
}

/** 开一个页签：已存在就聚焦并更新内容；超出上限按「最久没用」淘汰一个（不淘汰当前的）。 */
export function 开页签(态, 项) {
  const 旧 = 规整(态)
  const 来 = 项 !== null && typeof 项 === 'object' ? 项 : {}
  const 新键 = 键(来)
  const 已有 = 旧.页签们.find((x) => 键(x) === 新键)
  if (已有 !== undefined) {
    const 用 = 旧.序 + 1
    const 们 = 旧.页签们.map((x) => (x.id === 已有.id ? { ...已有, ...来, id: 已有.id, 用 } : x))
    return { 页签们: 们, 当前: 已有.id, 序: 用 }
  }
  const 用 = 旧.序 + 1
  const id = 't' + 用
  const 新 = { 来源: '我', 状态: '就绪', ...来, id, 用 }
  let 们 = [...旧.页签们, 新]
  if (们.length > 页签上限) {
    const 候选 = 们.filter((x) => x.id !== id).sort((a, b) => (Number(a.用) || 0) - (Number(b.用) || 0))
    const 去 = 候选[0]
    if (去 !== undefined) 们 = 们.filter((x) => x.id !== 去.id)
  }
  return { 页签们: 们, 当前: id, 序: 用 }
}

/** 长命开的页签（id 由壳给，方便壳那边的视图和界面页签对上）。不抢焦点时保留原来的当前页签（用户把当前页签锁住了）。 */
export function 收长命页签(态, 项, 选项 = {}) {
  const 旧 = 规整(态)
  const 来 = 项 !== null && typeof 项 === 'object' ? 项 : {}
  const 给id = typeof 来.id === 'string' && 来.id !== '' ? 来.id : ''
  if (给id === '') return 开页签(态, { 来源: '长命', ...来 })
  const 用 = 旧.序 + 1
  const 已有 = 旧.页签们.find((x) => x.id === 给id)
  const 不抢 = 选项?.不抢 === true
  const 当前还在 = 旧.页签们.some((x) => x.id === 旧.当前)
  if (已有 !== undefined) {
    const 们 = 旧.页签们.map((x) => (x.id === 给id ? { ...x, ...来, id: 给id, 用 } : x))
    return { 页签们: 们, 当前: 不抢 && 当前还在 ? 旧.当前 : 给id, 序: 用 }
  }
  const 新 = { 来源: '长命', 状态: '就绪', ...来, id: 给id, 用 }
  let 们 = [...旧.页签们, 新]
  if (们.length > 页签上限) {
    const 候选 = 们.filter((x) => x.id !== 给id).sort((a, b) => (Number(a.用) || 0) - (Number(b.用) || 0))
    const 去 = 候选[0]
    if (去 !== undefined) 们 = 们.filter((x) => x.id !== 去.id)
  }
  const 留旧 = 不抢 && 当前还在 && 们.some((x) => x.id === 旧.当前)
  return { 页签们: 们, 当前: 留旧 ? 旧.当前 : 给id, 序: 用 }
}

export function 切页签(态, id) {
  const 旧 = 规整(态)
  if (!旧.页签们.some((x) => x.id === id)) return 旧
  const 用 = 旧.序 + 1
  return { 页签们: 旧.页签们.map((x) => (x.id === id ? { ...x, 用 } : x)), 当前: id, 序: 用 }
}

export function 关页签(态, id) {
  const 旧 = 规整(态)
  const 位 = 旧.页签们.findIndex((x) => x.id === id)
  if (位 < 0) return 旧
  const 剩 = 旧.页签们.filter((x) => x.id !== id)
  let 当前 = 旧.当前
  if (当前 === id || !剩.some((x) => x.id === 当前)) {
    const 邻 = 剩[位] ?? 剩[位 - 1] ?? null
    当前 = 邻 !== null && 邻 !== undefined ? 邻.id : null
  }
  return { 页签们: 剩, 当前, 序: 旧.序 }
}

export function 更新页签(态, id, 补丁) {
  const 旧 = 规整(态)
  if (!旧.页签们.some((x) => x.id === id)) return 旧
  return { ...旧, 页签们: 旧.页签们.map((x) => (x.id === id ? { ...x, ...(补丁 ?? {}) } : x)) }
}

/** 存进 localStorage 的只有骨架：正文/大文本/种不落盘，恢复时再按路径拉。 */
const 留的字段 = ['id', '类', '标题', '路径', '地址', '来源', '锁', '基准', '旧路径', '新路径', '用']

export function 存页签(态) {
  const 旧 = 规整(态)
  const 页签们 = 旧.页签们.map((x) => {
    const 只 = {}
    for (const k of 留的字段) if (x?.[k] !== undefined) 只[k] = x[k]
    return 只
  })
  return JSON.stringify({ v: 1, 当前: 旧.当前, 序: 旧.序, 页签们 })
}

export function 读页签(串) {
  try {
    if (typeof 串 !== 'string' || 串.trim() === '') return null
    const 物 = JSON.parse(串)
    if (物 === null || typeof 物 !== 'object' || !Array.isArray(物.页签们)) return null
    const 页签们 = 物.页签们
      .filter((x) => x !== null && typeof x === 'object' && typeof x.id === 'string' && typeof x.类 === 'string')
      .slice(-页签上限)
      .map((x) => ({ ...x }))
    if (页签们.length === 0) return null
    const 当前 = 页签们.some((x) => x.id === 物.当前) ? 物.当前 : 页签们[页签们.length - 1].id
    return { 页签们, 当前, 序: Number.isFinite(Number(物.序)) ? Number(物.序) : 页签们.length }
  } catch { return null }
}

/** 这个页签是什么类型（给头里的徽标用）。 */
export function 种文(页签) {
  if (页签 === null || typeof 页签 !== 'object') return ''
  const 类 = String(页签.类 ?? '')
  if (类 === '浏览器') return '浏览器'
  if (类 === '审查') return '审查'
  const 种 = String(页签.种 ?? '')
  const 名表 = { markdown: 'Markdown', html: 'HTML', svg: 'SVG', image: '图片', json: 'JSON', text: '文本', pdf: 'PDF', docx: 'Word', xlsx: '表格', pptx: '幻灯片', audio: '音频', video: '视频', binary: '文件' }
  if (名表[种] !== undefined) return 名表[种]
  return 类 === '交付' ? '交付' : '文件'
}
