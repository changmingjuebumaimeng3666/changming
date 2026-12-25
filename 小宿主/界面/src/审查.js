// 审查页签的数据整形（2026-12-25 · M4）：统一 diff → 能画的块（文件 / 块 / 行），以及「未改行折叠」。
// 纯函数，不碰 React / DOM，能直接进 node --test。

const 块头 = /^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@(.*)$/

/** 把 git 的统一 diff 文本拆成文件 → 块 → 行。行上带旧/新行号，增删着色靠 型。 */
export function 解析补丁(文本) {
  const 行们 = String(文本 ?? '').split('\n')
  const 文件们 = []
  let 文件 = null
  let 块 = null
  let 旧号 = 0
  let 新号 = 0
  let 加 = 0
  let 减 = 0
  let 在块头前 = true
  const 保文件 = () => {
    if (文件 === null) {
      文件 = { 名: '', 旧名: '', 新名: '', 块们: [] }
      文件们.push(文件)
    }
    return 文件
  }
  for (const 行 of 行们) {
    if (行 === '') continue
    if (行.startsWith('diff --git ')) {
      文件 = { 名: '', 旧名: '', 新名: '', 块们: [] }
      文件们.push(文件)
      块 = null
      在块头前 = true
      const m = /^diff --git a\/(.+?) b\/(.+)$/.exec(行)
      if (m !== null) {
        文件.旧名 = m[1]
        文件.新名 = m[2]
        文件.名 = m[2]
      }
      continue
    }
    if (行.startsWith('--- ')) {
      const f = 保文件()
      if (在块头前) {
        const p = 行.slice(4).trim()
        if (p !== '/dev/null') f.旧名 = p.replace(/^a\//, '')
        if (f.名 === '') f.名 = f.旧名
      }
      continue
    }
    if (行.startsWith('+++ ')) {
      const f = 保文件()
      if (在块头前) {
        const p = 行.slice(4).trim()
        if (p !== '/dev/null') {
          f.新名 = p.replace(/^b\//, '')
          f.名 = f.新名
        }
      }
      continue
    }
    const m = 块头.exec(行)
    if (m !== null) {
      const f = 保文件()
      在块头前 = false
      块 = {
        头: 行,
        注: String(m[5] ?? '').trim(),
        旧起: Number(m[1]),
        旧数: m[2] === undefined ? 1 : Number(m[2]),
        新起: Number(m[3]),
        新数: m[4] === undefined ? 1 : Number(m[4]),
        行们: [],
      }
      f.块们.push(块)
      旧号 = 块.旧起
      新号 = 块.新起
      continue
    }
    if (块 === null) continue
    if (行.startsWith('\\')) {
      块.行们.push({ 型: '标', 旧: null, 新: null, 文: 行 })
      continue
    }
    const 头字 = 行[0]
    if (头字 === '+') {
      块.行们.push({ 型: '加', 旧: null, 新: 新号, 文: 行.slice(1) })
      新号 += 1
      加 += 1
    } else if (头字 === '-') {
      块.行们.push({ 型: '减', 旧: 旧号, 新: null, 文: 行.slice(1) })
      旧号 += 1
      减 += 1
    } else if (头字 === ' ') {
      块.行们.push({ 型: '平', 旧: 旧号, 新: 新号, 文: 行.slice(1) })
      旧号 += 1
      新号 += 1
    }
  }
  return { 文件们: 文件们.filter((f) => f.块们.length > 0 || f.名 !== ''), 加, 减 }
}

/** 把一块里长串没改的行折起来：只露头尾「边」行，中间的可点开。 */
export function 折行(行们, { 边 = 2, 门槛 = 6 } = {}) {
  const 出 = []
  const 列 = Array.isArray(行们) ? 行们 : []
  let i = 0
  while (i < 列.length) {
    const 行 = 列[i]
    if (行?.型 !== '平') {
      出.push({ 型: '行', 行 })
      i += 1
      continue
    }
    let j = i
    while (j < 列.length && 列[j]?.型 === '平') j += 1
    const 数 = j - i
    if (数 > 门槛 && 数 > 边 * 2) {
      for (let k = i; k < i + 边; k += 1) 出.push({ 型: '行', 行: 列[k] })
      出.push({ 型: '折', 数: 数 - 边 * 2, 行们: 列.slice(i + 边, j - 边) })
      for (let k = j - 边; k < j; k += 1) 出.push({ 型: '行', 行: 列[k] })
    } else {
      for (let k = i; k < j; k += 1) 出.push({ 型: '行', 行: 列[k] })
    }
    i = j
  }
  return 出
}
