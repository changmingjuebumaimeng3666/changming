// 工作台状态（2026-12-25 · M0 从「预览面板」升级）：页签状态 + 宽度 + 开关 + 恢复补内容。
// 宽度写进 CSS 变量 --pw，让整页往左让；根节点挂 data-预览，右栏让位（沿用旧机制）。
import { useState, useEffect, useCallback, useRef } from 'react'
import { 接口 } from './接口.js'
import { 静默 } from './静默.js'
import { 空态, 开页签 as 开页签模型, 关页签 as 关页签模型, 切页签 as 切页签模型, 更新页签, 存页签, 读页签, 收长命页签 } from './工作台.js'

const 存键 = '工作台页签'
const 宽键 = '工作台宽'

function 读宽() {
  try {
    const n = Number(localStorage.getItem(宽键) ?? localStorage.getItem('预览宽'))
    return n >= 380 && n <= 1200 ? n : 520
  } catch { return 520 }
}

export function use工作台(通知状态) {
  const [工作台开, 设工作台开] = useState(false)
  const [态, 设态] = useState(() => {
    try { return 读页签(localStorage.getItem(存键)) ?? 空态() } catch { return 空态() }
  })
  const [宽度, 设宽度原] = useState(读宽)
  const 补过 = useRef(new Set())

  const 设宽 = useCallback((w) => {
    const n = Math.max(380, Math.min(1200, Math.round(Number(w) || 520)))
    设宽度原(n)
    try { localStorage.setItem(宽键, String(n)) } catch (e) { 静默(e, '工作台') }
  }, [])

  // 页签骨架落盘
  useEffect(() => {
    try { localStorage.setItem(存键, 存页签(态)) } catch (e) { 静默(e, '工作台') }
  }, [态])

  // 占多宽：整页往左让；关掉就还回去
  useEffect(() => {
    document.documentElement.style.setProperty('--pw', 工作台开 ? 宽度 + 'px' : '0px')
    const 根 = document.documentElement
    if (工作台开) 根.setAttribute('data-预览', '开')
    else 根.removeAttribute('data-预览')
    return () => { 根.style.setProperty('--pw', '0px'); 根.removeAttribute('data-预览') }
  }, [工作台开, 宽度])

  const 开工作台 = useCallback(() => 设工作台开(true), [])
  const 关工作台 = useCallback(() => 设工作台开(false), [])

  // 长命操作浏览器（2026-12-25 · M3）：壳推过来的事件——开/聚焦/关页签、可操作、操作中。
  // 用户把当前页签「锁」住了，长命开/切别的页签就不抢画面（只加页签，不切当前）。
  useEffect(() => {
    const 听 = typeof window !== 'undefined' ? window.壳?.浏览器?.监听 : undefined
    if (typeof 听 !== 'function') return undefined
    const 当前锁着 = (旧) => {
      const 现 = (旧?.页签们 ?? []).find((x) => x.id === 旧?.当前)
      return !!(现 && 现.类 === '浏览器' && 现.锁 === true)
    }
    let 止 = null
    try {
      止 = 听((事) => {
        if (!事 || typeof 事 !== 'object') return
        const id = String(事.id ?? '')
        if (id === '') return
        if (事.类型 === '开页签') {
          const 项 = {
            类: '浏览器', id, 标题: 事.标题 || 事.地址 || '新网页', 地址: 事.地址 || 'about:blank',
            来源: 事.来源 === '我' ? '我' : '长命', 状态: 事.状态 === '载入中' ? '载入中' : '就绪',
            可操作: 事.可操作 === true, 操作中: false,
          }
          设工作台开(true)
          设态((旧) => 收长命页签(旧, 项, { 不抢: 当前锁着(旧) }))
        } else if (事.类型 === '聚焦页签') {
          设工作台开(true)
          设态((旧) => (当前锁着(旧) && 旧.当前 !== id ? 旧 : 切页签模型(旧, id)))
        } else if (事.类型 === '关页签') {
          设态((旧) => 关页签模型(旧, id))
        } else if (事.类型 === '可操作') {
          设态((旧) => 更新页签(旧, id, { 可操作: 事.可操作 === true }))
        } else if (事.类型 === '操作中') {
          设态((旧) => 更新页签(旧, id, { 操作中: 事.开 === true }))
        }
      })
    } catch { 止 = null }
    return () => { if (typeof 止 === 'function') { try { 止() } catch { /* 已经没了 */ } } }
  }, [])

  // 页签没了（关掉或超上限被淘汰）就把壳里的浏览器视图也收掉，别留看不见的页面占内存。
  const 浏览器id们 = useRef(null)
  useEffect(() => {
    const 现 = new Set((态?.页签们 ?? []).filter((x) => x?.类 === '浏览器').map((x) => x.id))
    const 上 = 浏览器id们.current
    浏览器id们.current = 现
    if (上 === null) return
    for (const id of 上) {
      if (现.has(id)) continue
      try { window.壳?.浏览器?.关?.(id)?.catch?.(() => {}) } catch (e) { 静默(e, '工作台') }
    }
  }, [态?.页签们])

  // 开预览（2026-12-25 加第三参）：回 true/false，给「附件先试原路径、看不了再拷」用。
  const 开预览 = useCallback(async (路径, 来源 = '我', 选项 = {}) => {
    try {
      const r = await fetch(接口('/artifact?path=') + encodeURIComponent(String(路径 ?? '')))
      const d = await r.json()
      if (!d || !d.ok) { if (选项?.静默 !== true) 通知状态(d?.错误 ?? '打不开'); return false }
      设态((旧) => 开页签模型(旧, {
        类: '文件', 标题: String(选项?.标题 ?? d.名 ?? ''), 路径: d.路径 ?? String(路径 ?? ''), 来源,
        种: d.种, 字节: d.字节, 文本: d.文本 ?? '', 提示: d.提示 ?? '', 转换错误: d.转换错误 ?? '', 截了: !!d.截了, 状态: '就绪',
      }))
      设工作台开(true)
      return true
    } catch (e) {
      if (选项?.静默 !== true) 通知状态('打不开：' + (e?.message ?? e))
      return false
    }
  }, [通知状态])

  const 开页签 = useCallback((项) => {
    const 来 = 项 !== null && typeof 项 === 'object' ? 项 : {}
    补过.current.clear()
    设态((旧) => 开页签模型(旧, 来))
    设工作台开(true)
  }, [])

  // 开审查页签（2026-12-25 · M4）：单个文件的 git 改动、整个仓库的未提交改动，或两版文本对比。
  const 开审查 = useCallback((路径 = '', 选项 = {}) => {
    const 旧路径 = String(选项?.旧路径 ?? '')
    const 新路径 = String(选项?.新路径 ?? '')
    const 两版 = 旧路径 !== '' && 新路径 !== ''
    const 基准 = 两版 ? '两版' : String(选项?.基准 ?? 'HEAD')
    const 名 = 两版 ? (旧路径.split(/[\\/]/).pop() + ' → ' + 新路径.split(/[\\/]/).pop()) : String(路径 ?? '').split(/[\\/]/).pop()
    const 标题 = String(选项?.标题 ?? (两版 ? '两版对比' : (String(路径 ?? '') !== '' ? '改动 · ' + 名 : '未提交改动')))
    const 项 = 两版
      ? { 类: '审查', 标题, 路径: 旧路径 + ' → ' + 新路径, 旧路径, 新路径, 基准, 来源: 选项?.来源 ?? '我', 状态: '就绪' }
      : { 类: '审查', 标题, 路径: String(路径 ?? ''), 基准, 来源: 选项?.来源 ?? '我', 状态: '就绪' }
    补过.current.clear()
    设态((旧) => 开页签模型(旧, 项))
    设工作台开(true)
  }, [])

  const 关页签 = useCallback((id) => 设态((旧) => 关页签模型(旧, id)), [])
  const 切页签 = useCallback((id) => 设态((旧) => 切页签模型(旧, id)), [])

  // 恢复出来的文件页签只有路径：当前激活的那份去 /preview 补一次内容
  const 当前 = 态.页签们.find((x) => x.id === 态.当前)
  const 当前id = 当前?.id ?? ''
  const 当前要补 = 当前 !== undefined && 当前.类 === '文件' && 当前.种 === undefined && 当前.状态 !== '载入中' && 当前.状态 !== '失败'
  useEffect(() => {
    if (!工作台开 || !当前要补 || 当前id === '') return
    if (补过.current.has(当前id)) return
    补过.current.add(当前id)
    const 路径 = 当前.路径
    设态((旧) => 更新页签(旧, 当前id, { 状态: '载入中', 错误: '' }))
    fetch(接口('/artifact?path=') + encodeURIComponent(String(路径 ?? '')))
      .then((r) => r.json())
      .then((d) => {
        if (!d || !d.ok) { 设态((旧) => 更新页签(旧, 当前id, { 状态: '失败', 错误: d?.错误 ?? '打不开' })); return }
        设态((旧) => 更新页签(旧, 当前id, { 状态: '就绪', 标题: d.名 ?? 当前.标题, 种: d.种, 字节: d.字节, 文本: d.文本 ?? '', 提示: d.提示 ?? '', 转换错误: d.转换错误 ?? '', 截了: !!d.截了 }))
      })
      .catch((e) => { 设态((旧) => 更新页签(旧, 当前id, { 状态: '失败', 错误: String(e?.message ?? e) })) })
  }, [工作台开, 当前要补, 当前id])

  return { 工作台开, 设工作台开, 开工作台, 关工作台, 态, 设态, 宽度, 设宽, 开预览, 开审查, 开页签, 关页签, 切页签 }
}
