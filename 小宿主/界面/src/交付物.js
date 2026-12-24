// 交付物（2026-12-24）：把 present 工具的调用从过程流里拎出来，
// 在正文下面单独出「交付物」区（大卡片、图片直接可见）。
// 纯函数，不碰 DOM，能进 node --test。
const 图后缀 = new Set(['png', 'jpg', 'jpeg', 'gif', 'webp', 'bmp'])

export function 尾名(路径) {
  const s = String(路径 ?? '')
  const i = Math.max(s.lastIndexOf('/'), s.lastIndexOf('\\'))
  return i >= 0 ? s.slice(i + 1) : s
}

/** 看文件是哪一型：图 / svg / 网页 / 文 / 件。 */
export function 看型(路径) {
  const 名 = 尾名(路径).toLowerCase()
  const 点 = 名.lastIndexOf('.')
  const 尾 = 点 >= 0 ? 名.slice(点 + 1) : ''
  if (图后缀.has(尾)) return '图'
  if (尾 === 'svg') return 'svg'
  if (尾 === 'html' || 尾 === 'htm') return '网页'
  if (尾 === 'md' || 尾 === 'txt' || 尾 === 'json') return '文'
  return '件'
}

/**
 * 从一条消息的 parts 里抠出交付物。
 * 认 present 工具的参（JSON.files）；参缺了或被截断了就从结果文本兜底抠。
 * 同一个路径只留一份；结果里写着「找不到」的标 缺失。
 */
export function 抠交付们(parts) {
  const 出 = []
  const 见过 = new Set()
  for (const p of (Array.isArray(parts) ? parts : [])) {
    if (p?.type !== 'tool' || String(p?.名 ?? '') !== 'present') continue
    const 结果 = String(p?.出 ?? '')
    let 文件们 = []
    try {
      const 参 = JSON.parse(String(p?.参 ?? ''))
      if (Array.isArray(参?.files)) 文件们 = 参.files
    } catch { 文件们 = [] }
    if (文件们.length === 0) {
      for (const 行 of 结果.split('\n')) {
        const m = 行.match(/^\s*-\s*(.+?)（/)
        if (m) 文件们.push({ path: m[1].trim() })
      }
    }
    for (const f of 文件们) {
      const 路径 = String(f?.path ?? '').trim()
      if (路径 === '' || 见过.has(路径)) continue
      见过.add(路径)
      const 缺失 = 结果.split('\n').some((l) => l.includes(路径) && l.includes('找不到'))
      出.push({
        路径,
        名: 尾名(路径),
        说明: String(f?.description ?? '').trim(),
        型: 看型(路径),
        缺失,
      })
    }
  }
  return 出
}
