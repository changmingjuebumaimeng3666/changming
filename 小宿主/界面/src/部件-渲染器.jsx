// 工作台渲染器（2026-12-25 · M0 起步，M1 扩产物）：按页签的种分派。
// md / html / svg / 图片 / 文本；M1 加 pdf / docx / xlsx / pptx（文字版）/ 音视频 / 二进制。
// 重型库（JSZip、docx-preview、SheetJS）不打进主包：用到才从 /vendor 动态拉。
import { memo, useEffect, useRef, useState } from 'react'
import { 接口 } from './接口.js'
import { 渲染 } from './渲染.js'
import { 包svg文档 } from './效果图.js'
import { 审查看 } from './部件-审查.jsx'
import { 高亮代码 } from './部件-高亮代码.jsx'
import { 按路径认语言 } from './高亮.js'

const 脚本们 = new Map()

/** 按需载一个 /vendor 下的脚本，返回它挂在 window 上的全局对象。 */
function 载脚本(文件, 全局名) {
  if (typeof window !== 'undefined' && window[全局名]) return Promise.resolve(window[全局名])
  if (脚本们.has(文件)) return 脚本们.get(文件)
  const p = new Promise((好, 坏) => {
    if (typeof document === 'undefined') { 坏(new Error('没有页面环境')); return }
    const 签 = document.createElement('script')
    签.src = 接口('/vendor/' + 文件)
    签.async = true
    签.onload = () => {
      if (window[全局名]) 好(window[全局名])
      else 坏(new Error('脚本载入了，但没找到 ' + 全局名))
    }
    签.onerror = () => { 脚本们.delete(文件); 坏(new Error('脚本载不起来：' + 文件)) }
    document.head.appendChild(签)
  })
  脚本们.set(文件, p)
  return p
}

function 打开按钮({ 路径, 标签 = '用系统程序打开' }) {
  const 壳 = typeof window !== 'undefined' ? window.壳 : undefined
  const [错, 设错] = useState('')
  const [忙, 设忙] = useState(false)
  if (!壳 || typeof 壳.打开文件 !== 'function') {
    return <span className="wb-shot">（要在桌面壳里才能用系统程序打开）</span>
  }
  const 点 = async () => {
    设忙(true); 设错('')
    try {
      const r = await 壳.打开文件(路径 ?? '')
      if (r && r.ok === false) 设错(r.错误 || '没打开')
    } catch (e) { 设错(String(e?.message ?? e)) }
    finally { 设忙(false) }
  }
  return (
    <span className="wb-openwrap">
      <button type="button" className="wb-openbtn" disabled={忙} onClick={点}>{标签}</button>
      {错 !== '' && <span className="wb-err"> {错}</span>}
    </span>
  )
}

function Pdf看({ 页签 }) {
  const 帧 = useRef(null)
  const [空, 设空] = useState(false)
  const 路径 = 页签.路径 ?? ''
  const 文件址 = 接口('/file?path=' + encodeURIComponent(路径))
  useEffect(() => {
    设空(false)
    // 有些环境（没开 PDF 插件的 Electron）iframe 会一片空白，2 秒后还是空的就明说
    const 时 = setTimeout(() => {
      try {
        const 内 = 帧.current?.contentDocument
        if (内 && 内.body && 内.body.innerHTML.trim() === '' && !内.querySelector('embed, object')) 设空(true)
      } catch (e) { /* 读不到说明阅读器起了，别乱报 */ }
    }, 1500)
    return () => clearTimeout(时)
  }, [路径])
  return (
    <div className="wb-pdfwrap">
      <iframe ref={帧} className="pvframe wb-pdf" title={页签.标题 ?? 'PDF'} src={文件址} />
      {空 && <div className="wb-note">这个环境没开 PDF 阅读器，这里看不了；<打开按钮 路径={路径} /></div>}
    </div>
  )
}

function Docx看({ 页签 }) {
  const 盒 = useRef(null)
  const [错, 设错] = useState('')
  const [忙, 设忙] = useState(true)
  const 路径 = 页签.路径 ?? ''
  useEffect(() => {
    let 活 = true
    设忙(true); 设错('')
    ;(async () => {
      try {
        await 载脚本('jszip.min.js', 'JSZip')
        const 印 = await 载脚本('docx-preview.min.js', 'docx')
        const r = await fetch(接口('/file?path=' + encodeURIComponent(路径)))
        if (!r || r.ok === false) throw new Error('取文件失败')
        const 缓 = await r.arrayBuffer()
        if (!活 || !盒.current) return
        盒.current.innerHTML = ''
        if (typeof 印?.renderAsync !== 'function') throw new Error('docx 组件没载起来')
        await 印.renderAsync(缓, 盒.current, undefined, { className: 'docx', inWrapper: true, ignoreWidth: true, ignoreHeight: true })
      } catch (e) { if (活) 设错(String(e?.message ?? e)) }
      finally { if (活) 设忙(false) }
    })()
    return () => { 活 = false }
  }, [路径])
  return (
    <div className="wb-docx">
      {忙 && <div className="wb-hint">正在排版……</div>}
      {错 !== '' && <div className="wb-err">Word 排不出来：{错}　<打开按钮 路径={路径} /></div>}
      <div className="wb-docx-box" ref={盒} />
    </div>
  )
}

function Xlsx看({ 页签 }) {
  const [表们, 设表们] = useState(null)
  const [当前, 设当前] = useState(0)
  const [错, 设错] = useState('')
  const 路径 = 页签.路径 ?? ''
  useEffect(() => {
    let 活 = true
    设表们(null); 设错(''); 设当前(0)
    ;(async () => {
      try {
        const 库 = await 载脚本('xlsx.full.min.js', 'XLSX')
        const r = await fetch(接口('/file?path=' + encodeURIComponent(路径)))
        if (!r || r.ok === false) throw new Error('取文件失败')
        const 缓 = await r.arrayBuffer()
        const 书 = 库.read(缓, { type: 'array' })
        const 名单 = Array.isArray(书?.SheetNames) ? 书.SheetNames : []
        const 得 = 名单.map((名) => {
          const 全 = 库.utils.sheet_to_json(书.Sheets[名], { header: 1, defval: '', blankrows: false })
          const 行们 = (Array.isArray(全) ? 全 : []).slice(0, 300).map((行) => (Array.isArray(行) ? 行.slice(0, 60) : [行]))
          return { 名, 行们, 截了: Array.isArray(全) && 全.length > 300 }
        })
        if (活) 设表们(得)
      } catch (e) { if (活) 设错(String(e?.message ?? e)) }
    })()
    return () => { 活 = false }
  }, [路径])
  if (错 !== '') return <div className="wb-err">表格读不出来：{错}　<打开按钮 路径={路径} /></div>
  if (表们 === null) return <div className="wb-hint">正在读表格……</div>
  if (表们.length === 0) return <div className="wb-hint">这个表里没有工作表。</div>
  const 当前表 = 表们[Math.min(当前, 表们.length - 1)]
  return (
    <div className="wb-sheet">
      {表们.length > 1 && (
        <div className="wb-sheettabs">
          {表们.map((t, i) => (
            <button key={t.名} type="button" className={'wb-sheetab' + (i === 当前 ? ' on' : '')} onClick={() => 设当前(i)}>{t.名}</button>
          ))}
        </div>
      )}
      <div className="wb-sheet-scroll">
        <table className="wb-table">
          <tbody>
            {当前表.行们.map((行, i) => (
              <tr key={i}>{行.map((格, j) => <td key={j}>{String(格 ?? '')}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
      {当前表.截了 && <div className="wb-hint">只显示前 300 行。</div>}
    </div>
  )
}

export const 渲染器 = memo(function 渲染器({ 页签 }) {
  if (页签 === null || 页签 === undefined) return null
  if (页签.状态 === '载入中') return <div className="wb-hint">正在打开……</div>
  if (页签.状态 === '失败') return <div className="wb-err">打不开：{页签.错误 ?? '原因不明'}</div>
  if (页签.类 === '浏览器') {
    return (
      <div className="wb-webph">
        <div className="wb-webph-t">{页签.标题 || 页签.地址 || '浏览器'}</div>
        <div className="wb-hint">内嵌浏览器在 M2 接入；现在先在系统浏览器里看。</div>
      </div>
    )
  }
  if (页签.类 === '审查') return <审查看 页签={页签} />
  const 种 = 页签.种
  const 路径 = 页签.路径 ?? ''
  const 文件址 = 接口('/file?path=' + encodeURIComponent(路径))
  if (种 === 'markdown') return <div className="md" dangerouslySetInnerHTML={渲染(页签.文本 ?? '')} />
  if (种 === 'html' || 种 === 'svg') {
    return (
      <iframe
        className="pvframe"
        title="预览"
        sandbox="allow-scripts"
        srcDoc={种 === 'svg' ? 包svg文档(页签.文本 ?? '') : (页签.文本 ?? '')}
      />
    )
  }
  if (种 === 'image') return <img className="pvimg" src={文件址} alt={页签.标题 ?? '图'} />
  if (种 === 'pdf') return <Pdf看 页签={页签} />
  if (种 === 'docx') return <Docx看 页签={页签} />
  if (种 === 'xlsx') return <Xlsx看 页签={页签} />
  if (种 === 'pptx') {
    const 文 = String(页签.文本 ?? '')
    return (
      <div className="wb-pptx-wrap">
        <div className="wb-note">{页签.提示 || '文字版（版式不还原）'}</div>
        {文 !== '' ? (
          <>
            <pre className="pvpre wb-pptx">{文}</pre>
            {页签.截了 ? <div className="wb-hint">太长，只显示前 20 万字。</div> : null}
            <打开按钮 路径={路径} 标签="用系统程序打开原件（看版式）" />
          </>
        ) : (
          <div className="wb-err">转不出文字：{页签.转换错误 || '可能是只有图片的幻灯片'}　<打开按钮 路径={路径} /></div>
        )}
      </div>
    )
  }
  if (种 === 'audio') {
    return (
      <div className="wb-media">
        <div className="wb-media-t">{页签.标题 || '音频'}</div>
        <audio controls preload="metadata" src={文件址} />
      </div>
    )
  }
  if (种 === 'video') {
    return (
      <div className="wb-media">
        <video controls preload="metadata" src={文件址} />
      </div>
    )
  }
  if (种 === 'binary') {
    return (
      <div className="wb-bin">
        <div className="wb-bin-t">{页签.标题 || '文件'}</div>
        <div className="wb-hint">{页签.提示 || '这种文件不能直接看。'}</div>
        <打开按钮 路径={路径} />
      </div>
    )
  }
  const 语言 = 按路径认语言(路径 || 页签.标题 || '')
  if (语言) return <高亮代码 代码={页签.文本 ?? ''} 语言={语言} />
  return <pre className="pvpre">{页签.文本 ?? ''}</pre>
})
