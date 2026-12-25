// 内嵌浏览器视图池（2026-12-25 · M2）：每个浏览器页签一个 WebContentsView，由窗口装在上面。
// 界面只报占位框（getBoundingClientRect）与显隐；导航、分区、安全拦截、下载都在这里管。
const { WebContentsView, session } = require('electron')
const fs = require('node:fs')
const path = require('node:path')
const { 规整地址, 允许地址, 安全下载名 } = require('./浏览器规则.cjs')

const 分区名 = 'persist:长命内嵌'

function 装浏览器({ 根, 取窗口, 记 = () => {} }) {
  const 池 = new Map() // id → { 视图, 已显, 框, 地址 }
  const 会话 = session.fromPartition(分区名)
  const 下载目录 = path.join(根, '工作篮', '下载')
  let 会開了 = false
  let 会话就绪 = false

  function 找id(wc) {
    for (const [id, 项] of 池) if (项.视图.webContents === wc) return id
    return ''
  }
  function 发(数据) {
    try {
      const w = 取窗口()
      if (w && !w.isDestroyed()) w.webContents.send('壳:浏览器事件', 数据)
    } catch (e) { 记('发浏览器事件失败：' + (e && e.message ? e.message : e)) }
  }
  function 发事件(id, 数据) { 发({ id, ...数据 }) }

  function 安全设置() {
    if (会话就绪) return
    会话就绪 = true
    // 默认拒赔一切权限（通知、定位、摄像头、麦克风、剪贴板等）；页面要就告诉界面一声，但仍不给
    try {
      会话.setPermissionRequestHandler((_wc, 权限, 回调, 详情) => {
        发({ id: 找id(_wc), 类型: '被拒权限', 权限, 来源: 详情 && 详情.requestingUrl ? 详情.requestingUrl : '' })
        try { 回调(false) } catch {}
      })
      会话.setPermissionCheckHandler(() => false)
    } catch (e) { 记('权限处理器挂不上：' + (e && e.message ? e.message : e)) }
    if (!会開了) {
      会開了 = true
      return
    }
  }
  try {
    会话.on('will-download', (_e, item, wc) => {
      const id = 找id(wc)
      const 名 = 安全下载名(item.getFilename())
      const 全 = path.join(下载目录, Date.now() + '-' + 名)
      try { fs.mkdirSync(下载目录, { recursive: true }) } catch {}
      try { item.setSavePath(全) } catch {}
      发({ id, 类型: '下载中', 名 })
      item.once('done', (_ev, 态) => 发({ id, 类型: '下载', 状态: 态, 名, 路径: 全 }))
    })
  } catch (e) { 记('下载监听挂不上：' + (e && e.message ? e.message : e)) }
  安全设置()

  function 导航状态(id, wc) {
    let 可后退 = false
    let 可前进 = false
    try {
      const h = wc.navigationHistory
      if (h) { 可后退 = h.canGoBack(); 可前进 = h.canGoForward() }
    } catch (e) { /* 老版本没有 navigationHistory，就算了 */ }
    let 标题 = ''
    try { 标题 = wc.getTitle() } catch {}
    发事件(id, { 类型: '导航', 地址: wc.getURL(), 标题, 可后退, 可前进 })
  }

  function 建(id) {
    const 视图 = new WebContentsView({
      webPreferences: {
        partition: 分区名,
        contextIsolation: true,
        nodeIntegration: false,
        sandbox: true,
        webSecurity: true,
      },
    })
    const wc = 视图.webContents
    const 项 = { 视图, 已显: false, 框: null, 地址: 'about:blank' }
    池.set(id, 项)
    const 拦 = (事件, 网址) => {
      if (!允许地址(网址)) {
        事件.preventDefault()
        发事件(id, { 类型: '失败', 错误: '只允许 http/https 网页：' + String(网址) })
      }
    }
    wc.on('will-navigate', (e, url) => 拦(e, url))
    wc.on('will-redirect', (e, url) => 拦(e, url))
    wc.setWindowOpenHandler(({ url }) => {
      // 弹窗不回新视图：同源/外链都拦在同页签里开（只放行 http/https/about:blank）
      if (允许地址(url)) { try { wc.loadURL(url) } catch { /* 加载失败会走 did-fail-load */ } }
      return { action: 'deny' }
    })
    wc.on('page-title-updated', () => 导航状态(id, wc))
    wc.on('did-start-loading', () => 发事件(id, { 类型: '载入中' }))
    wc.on('did-stop-loading', () => { 发事件(id, { 类型: '就绪' }); 导航状态(id, wc) })
    wc.on('did-fail-load', (_e, 码, 说明, 网址, 主帧) => {
      if (主帧 === false) return
      if (码 === -3) return // 用户中途取消，不算错
      发事件(id, { 类型: '失败', 错误: `${说明 || '载入失败'}（${码}）`, 地址: 网址 || '' })
    })
    wc.on('did-navigate', (_e, url) => { 项.地址 = url; 导航状态(id, wc) })
    wc.on('did-navigate-in-page', () => 导航状态(id, wc))
    wc.on('render-process-gone', (_e, 详情) => 发事件(id, { 类型: '失败', 错误: '页面进程没了：' + ((详情 && 详情.reason) || '') }))
    return 项
  }

  function 套框(w, 项) {
    if (!项 || !项.框) return
    let [宽, 高] = [0, 0]
    try { [宽, 高] = w.getContentSize() } catch {}
    const 框 = 项.框
    const x = Math.max(0, Math.min(Math.round(Number(框.x) || 0), Math.max(0, 宽 - 1)))
    const y = Math.max(0, Math.min(Math.round(Number(框.y) || 0), Math.max(0, 高 - 1)))
    const ww = Math.max(1, Math.min(Math.round(Number(框.w) || 0), 宽 - x))
    const hh = Math.max(1, Math.min(Math.round(Number(框.h) || 0), 高 - y))
    try { 项.视图.setBounds({ x, y, width: ww, height: hh }) } catch (e) { 记('设浏览器框失败：' + (e && e.message ? e.message : e)) }
  }

  const ipcMain = require('electron').ipcMain
  ipcMain.handle('壳:浏览器打开', async (_e, 参) => {
    try {
      const id = String((参 && 参.id) || '').trim()
      if (id === '') return { ok: false, 错误: '缺页签 id' }
      const 规 = 规整地址((参 && 参.地址) || 'about:blank')
      if (!规.ok) { 发事件(id, { 类型: '失败', 错误: 规.错误 }); return { ok: false, 错误: 规.错误 } }
      let 项 = 池.get(id)
      if (!项) {
        项 = 建(id)
        项.地址 = 规.地址
        try { 项.视图.webContents.loadURL(规.地址) } catch (e) { 发事件(id, { 类型: '失败', 错误: String((e && e.message) || e) }) }
      } else {
        const 当 = ''
        let 现 = 当
        try { 现 = 项.视图.webContents.getURL() } catch {}
        if (规.地址 !== 'about:blank' && 现 !== 规.地址) {
          项.地址 = 规.地址
          try { 项.视图.webContents.loadURL(规.地址) } catch (e) { 发事件(id, { 类型: '失败', 错误: String((e && e.message) || e) }) }
        }
        导航状态(id, 项.视图.webContents)
      }
      return { ok: true, 地址: 项.地址 }
    } catch (e) { return { ok: false, 错误: String((e && e.message) || e) } }
  })

  ipcMain.handle('壳:浏览器显示', async (_e, 参) => {
    try {
      const id = String((参 && 参.id) || '')
      const 示 = !!(参 && 参.示)
      const 项 = 池.get(id)
      if (!项) return { ok: false, 错误: '没有这个页签的视图' }
      const w = 取窗口()
      if (!w || w.isDestroyed()) return { ok: false, 错误: '窗口不在了' }
      if (示) {
        // 确保它挂在窗口上并且是最后加入的（叠在最上面）
        try { w.contentView.removeChildView(项.视图) } catch { /* 还没挂过 */ }
        try { w.contentView.addChildView(项.视图) } catch (e) { 记('挂视图失败：' + (e && e.message ? e.message : e)) }
        套框(w, 项)
        try { 项.视图.setVisible(true) } catch {}
        项.已显 = true
      } else {
        try { 项.视图.setVisible(false) } catch {}
        项.已显 = false
      }
      return { ok: true, 已显: 项.已显 }
    } catch (e) { return { ok: false, 错误: String((e && e.message) || e) } }
  })

  ipcMain.handle('壳:浏览器框', async (_e, 参) => {
    try {
      const id = String((参 && 参.id) || '')
      const 项 = 池.get(id)
      if (!项) return { ok: false, 错误: '没有这个页签的视图' }
      const w = 取窗口()
      if (!w || w.isDestroyed()) return { ok: false, 错误: '窗口不在了' }
      项.框 = 参 && 参.框 ? 参.框 : null
      if (项.已显) 套框(w, 项)
      return { ok: true }
    } catch (e) { return { ok: false, 错误: String((e && e.message) || e) } }
  })

  ipcMain.handle('壳:浏览器导航', async (_e, 参) => {
    try {
      const id = String((参 && 参.id) || '')
      const 动作 = String((参 && 参.动作) || '')
      const 项 = 池.get(id)
      if (!项) return { ok: false, 错误: '没有这个页签的视图' }
      const wc = 项.视图.webContents
      if (动作 === 'back') { if (wc.navigationHistory.canGoBack()) wc.navigationHistory.goBack(); return { ok: true } }
      if (动作 === 'forward') { if (wc.navigationHistory.canGoForward()) wc.navigationHistory.goForward(); return { ok: true } }
      if (动作 === 'reload') { wc.reload(); return { ok: true } }
      if (动作 === 'stop') { wc.stop(); return { ok: true } }
      if (动作 === 'go') {
        const 规 = 规整地址((参 && 参.地址) || '')
        if (!规.ok) { 发事件(id, { 类型: '失败', 错误: 规.错误 }); return { ok: false, 错误: 规.错误 } }
        项.地址 = 规.地址
        wc.loadURL(规.地址)
        return { ok: true, 地址: 规.地址 }
      }
      return { ok: false, 错误: '不认识的导航动作：' + 动作 }
    } catch (e) { return { ok: false, 错误: String((e && e.message) || e) } }
  })

  ipcMain.handle('壳:浏览器关', async (_e, 参) => {
    try {
      const id = String((参 && 参.id) || '')
      const 项 = 池.get(id)
      if (!项) return { ok: true }
      const w = 取窗口()
      try { if (w && !w.isDestroyed()) w.contentView.removeChildView(项.视图) } catch {}
      try { 项.视图.webContents.close() } catch {}
      池.delete(id)
      return { ok: true }
    } catch (e) { return { ok: false, 错误: String((e && e.message) || e) } }
  })

  function 收尾() {
    for (const [id, 项] of 池) {
      try {
        const w = 取窗口()
        if (w && !w.isDestroyed()) w.contentView.removeChildView(项.视图)
      } catch {}
      try { 项.视图.webContents.close() } catch {}
      池.delete(id)
    }
  }

  return {
    收尾,
    摘要: () => [...池.entries()].map(([id, 项]) => ({
      id,
      地址: 项.地址,
      已显: 项.已显,
      框: 项.框,
      真的地址: (() => { try { return 项.视图.webContents.getURL() } catch { return '' } })(),
    })),
    取视图: (id) => { const 项 = 池.get(id); return 项 ? 项.视图 : null },
  }
}

module.exports = { 装浏览器, 分区名 }
