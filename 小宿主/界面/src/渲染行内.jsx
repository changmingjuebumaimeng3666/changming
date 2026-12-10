// 行内渲染（2026-12-03）：给「正在写的那一段」用。
// 以前尾巴走 dangerouslySetInnerHTML，每批换一次 innerHTML，浏览器整块重排重画，
// 看着就是闪。改成 React 元素：文字只追加到最后一个文本节点，DOM 不重建。
import { createElement as h, Fragment } from 'react'

// 结尾半个标记先不显示（比如刚写了个 ** 还没收尾）
function 稳一下(文本) {
  let t = String(文本 ?? '')
  for (const 记 of ['**', '__', '`']) {
    const 数 = (t.match(new RegExp(记.replace(/[*_`]/g, '\\$&'), 'g')) ?? []).length
    if (数 % 2 === 1 && t.endsWith(记) === false) {
      // 有落单的开始标记：把最后一个去掉，避免露出来
      const 位 = t.lastIndexOf(记)
      if (位 >= 0 && t.length - 位 < 60) t = t.slice(0, 位) + t.slice(位 + 记.length)
    }
  }
  return t
}

export function 渲染行内(文本) {
  const 段们 = String(文本).split(/\n{2,}/)
  const 出 = []
  段们.forEach((段, 段号) => {
    if (段号 > 0) 出.push(h('br', { key: 'br' + 段号 }))
    const 片 = 稳一下(段).split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g).filter((x) => x !== '')
    片.forEach((块, i) => {
      const 键 = 'p' + 段号 + '-' + i
      if (块.startsWith('**') && 块.endsWith('**') && 块.length > 4) {
        出.push(h('strong', { key: 键 }, 块.slice(2, -2)))
      } else if (块.startsWith('`') && 块.endsWith('`') && 块.length > 2) {
        出.push(h('code', { key: 键 }, 块.slice(1, -1)))
      } else if (块.startsWith('*') && 块.endsWith('*') && 块.length > 2) {
        出.push(h('em', { key: 键 }, 块.slice(1, -1)))
      } else {
        const 行们 = 块.split('\n')
        行们.forEach((行, j) => {
          if (j > 0) 出.push(h('br', { key: 键 + '-br' + j }))
          if (行 !== '') 出.push(h(Fragment, { key: 键 + '-' + j }, 行))
        })
      }
    })
  })
  return 出
}
