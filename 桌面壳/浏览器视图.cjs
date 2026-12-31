// 内嵌浏览器视图池（2026-12-25 · M2 能看；M3 长命能操作）：每个浏览器页签一个 WebContentsView，由窗口装在上面。
// 界面只报占位框（getBoundingClientRect）、显隐和「这一页许不许长命操作」；导航、分区、安全拦截、下载都在这里管。
// 长命操作走 webContents.debugger（CDP），只作用于这一个视图；默认「只给我看」，页签上点「让长命操作」才放开。
const { WebContentsView, session, ipcMain } = require('electron')
const fs = require('node:fs')
const path = require('node:path')
const { 规整地址, 允许地址, 安全下载名, 设禁端口 } = require('./浏览器规则.cjs')

const 分区名 = 'persist:长命内嵌'
const 等小段 = (毫秒) => new Promise((r) => setTimeout(r, 毫秒))

/** 读页面用的注入脚本：清掉旧序号，按可视顺序给可交互元素打 data-cm-idx，顺手拿正文与滚动位置。 */
function 读表达式(上限) {
  return `(() => {
    try {
      const 上限 = ${Math.floor(上限)};
      const 旧 = document.querySelectorAll('[data-cm-idx]');
      for (const el of 旧) el.removeAttribute('data-cm-idx');
      const 选 = 'a[href], button, input, textarea, select, [role="button"], [role="link"], [role="textbox"], [role="checkbox"], [contenteditable="true"], [onclick], summary';
      const 看得见 = (el) => {
        const r = el.getBoundingClientRect();
        if (r.width < 1 || r.height < 1) return false;
        const s = getComputedStyle(el);
        if (s.visibility === 'hidden' || s.display === 'none' || Number(s.opacity) === 0) return false;
        return true;
      };
      const 清 = (s) => String(s == null ? '' : s).replace(/\\s+/g, ' ').trim();
      const 元素们 = [];
      let n = 0;
      for (const el of document.querySelectorAll(选)) {
        if (n >= 120) break;
        if (!看得见(el)) continue;
        const 标签 = el.tagName.toLowerCase();
        const 项 = { 序号: n + 1, 标签 };
        const 文 = 清(el.innerText || el.textContent || '');
        const 名 = 清(el.getAttribute('aria-label') || el.getAttribute('title') || el.getAttribute('name') || '');
        const 提 = 清(el.getAttribute('placeholder') || '');
        if (标签 === 'input') { 项.型 = el.type || 'text'; 项.值 = 清(el.value).slice(0, 80); if (提) 项.提示 = 提.slice(0, 80); }
        else if (标签 === 'textarea') { 项.值 = 清(el.value).slice(0, 80); if (提) 项.提示 = 提.slice(0, 80); }
        else if (标签 === 'select') { 项.选项 = [...el.options].slice(0, 12).map((o) => 清(o.textContent)).filter(Boolean); 项.值 = 清(el.value); }
        else if (标签 === 'a' && el.href) { 项.网址 = String(el.href).slice(0, 300); }
        if (文) 项.文 = 文.slice(0, 100);
        if (名) 项.名 = 名.slice(0, 100);
        if (提 && !项.提示) 项.提示 = 提.slice(0, 100);
        n += 1;
        el.setAttribute('data-cm-idx', String(n));
        元素们.push(项);
      }
      const 正文 = document.body ? document.body.innerText : (document.documentElement ? document.documentElement.innerText : '');
      const 净 = String(正文 || '').replace(/[ \\t]+\\n/g, '\\n').replace(/\\n{3,}/g, '\\n\\n').trim();
      return {
        标题: document.title || '',
        地址: location.href,
        文本: 净.slice(0, 上限),
        截了: 净.length > 上限,
        元素们,
        滚动: { x: Math.round(window.scrollX), y: Math.round(window.scrollY), 高: Math.max(document.documentElement.scrollHeight, document.body ? document.body.scrollHeight : 0), 窗高: window.innerHeight, 窗宽: window.innerWidth },
      };
    } catch (e) { return { 错: String((e && e.message) || e) }; }
  })()`
}

function 装浏览器({ 根, 取窗口, 记 = () => {}, 端口 = 0 }) {
  // 内嵌浏览器不许导航到长命自己的管理端口（2026-12-31）：壳层规则一道拦住，
  // 打开 / 导航 / 页面自己跳 / 弹窗都过同一套规则。
  设禁端口(端口)
  const 池 = new Map() // id → { 视图, 已显, 框, 地址, 可操作, 操作中, 载入中 }
  const 会话 = session.fromPartition(分区名)
  const 下载目录 = path.join(根, '工作篮', '下载')
  let 会開了 = false
  let 会话就绪 = false
  let 命号 = 0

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
  function 安全标题(wc) { try { return String(wc.getTitle() || '') } catch { return '' } }
  function 安全地址(wc) { try { return String(wc.getURL() || '') } catch { return '' } }

  function 安全设置() {
    if (会话就绪) return
    会话就绪 = true
    // 默认拒赔一切权限（通知、定位、摄像头、麦克风、剪贴板等）；页面要就告诉界面一声，但仍不给
    try {
      会话.setPermissionRequestHandler((_wc, 权限, 回调, 详情) => {
        发({ id: 找id(_wc), 类型: '被拒权限', 权限, 来源: 详情 && 详情.requestingUrl ? 详情.requestingUrl : '' })
        try { 回调(false) } catch { /* 已经处理 */ }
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
    发事件(id, { 类型: '导航', 地址: wc.getURL(), 标题: 安全标题(wc), 可后退, 可前进 })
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
    const 项 = { 视图, 已显: false, 框: null, 地址: 'about:blank', 可操作: false, 操作中: false, 载入中: false }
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
    wc.on('did-start-loading', () => { 项.载入中 = true; 发事件(id, { 类型: '载入中' }) })
    wc.on('did-stop-loading', () => { 项.载入中 = false; 发事件(id, { 类型: '就绪' }); 导航状态(id, wc) })
    wc.on('did-fail-load', (_e, 码, 说明, 网址, 主帧) => {
      if (主帧 === false) return
      项.载入中 = false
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
        项.可操作 = 参?.可操作 === true
        try { 项.视图.webContents.loadURL(规.地址) } catch (e) { 发事件(id, { 类型: '失败', 错误: String((e && e.message) || e) }) }
      } else {
        // 已有视图：界面挂载时把「这一页可不可操作」同步过来（界面为准；刷新恢复默认收回权限）。
        // 地址不再重载——界面切页签只是重新挂载组件，重新载入会丢翻到一半的页面。
        if (参 && typeof 参.可操作 === 'boolean') 项.可操作 = 参.可操作
        导航状态(id, 项.视图.webContents)
      }
      return { ok: true, 地址: 项.地址, 可操作: 项.可操作 === true }
    } catch (e) { return { ok: false, 错误: String((e && e.message) || e) } }
  })

  ipcMain.handle('壳:浏览器可操作', async (_e, 参) => {
    try {
      const id = String((参 && 参.id) || '')
      const 项 = 池.get(id)
      if (!项) return { ok: false, 错误: '没有这个页签的视图' }
      项.可操作 = !!(参 && 参.可操作)
      发事件(id, { 类型: '可操作', 可操作: 项.可操作 })
      return { ok: true, 可操作: 项.可操作 }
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
      try { if (项.视图.webContents.debugger.isAttached()) 项.视图.webContents.debugger.detach() } catch { /* 没挂就算了 */ }
      const w = 取窗口()
      try { if (w && !w.isDestroyed()) w.contentView.removeChildView(项.视图) } catch {}
      try { 项.视图.webContents.close() } catch {}
      池.delete(id)
      return { ok: true }
    } catch (e) { return { ok: false, 错误: String((e && e.message) || e) } }
  })

  // ── 下面是给内嵌桥（长命浏览器工具）用的操作实现 ─────────────────────────

  function 等载完(wc, 毫秒 = 15000) {
    return new Promise((好) => {
      let 完 = false
      const 收 = (值) => {
        if (完) return
        完 = true
        clearTimeout(钟)
        try { wc.removeListener('did-finish-load', 成) } catch {}
        try { wc.removeListener('did-fail-load', 败) } catch {}
        好(值)
      }
      const 成 = () => 收({ ok: true })
      const 败 = (_e, 码, 说明, _址, 主帧) => {
        if (主帧 === false || 码 === -3) return
        收({ ok: false, 错误: (说明 || '载入失败') + '（' + 码 + '）' })
      }
      const 钟 = setTimeout(() => 收({ ok: true, 超时: true }), Math.max(200, 毫秒))
      wc.on('did-finish-load', 成)
      wc.on('did-fail-load', 败)
    })
  }

  function 等开始载入(wc, 项, 毫秒 = 900) {
    return new Promise((好) => {
      if (项.载入中 === true || wc.isLoading() === true) { 好(true); return }
      let 完 = false
      const 收 = (v) => {
        if (完) return
        完 = true
        clearTimeout(钟)
        try { wc.removeListener('did-start-loading', 起) } catch {}
        好(v)
      }
      const 起 = () => 收(true)
      const 钟 = setTimeout(() => 收(false), Math.max(50, 毫秒))
      wc.on('did-start-loading', 起)
    })
  }

  /** 操作之后看页面有没有开始跳转：跳了就等它载完，没跳就别干等太久。 */
  async function 等可能载入(wc, 项, 起等毫秒 = 900) {
    const 开始了 = await 等开始载入(wc, 项, 起等毫秒)
    if (!开始了) return true
    const 起 = Date.now()
    while (Date.now() - 起 < 12000) {
      try { if (项.载入中 !== true && wc.isLoading() !== true) return true } catch { return true }
      await 等小段(120)
    }
    return true
  }

  function 找目标(参) {
    const 要 = String((参 && (参.页签 ?? 参.id)) ?? '').trim()
    if (要 !== '') {
      const 项 = 池.get(要)
      return 项 ? { id: 要, 项 } : null
    }
    for (const [id, 项] of 池) if (项.已显) return { id, 项 }
    const 可们 = [...池.entries()].filter(([, 项]) => 项.可操作 === true)
    if (可们.length === 1) return { id: 可们[0][0], 项: 可们[0][1] }
    if (池.size === 1) { const [id, 项] = [...池.entries()][0]; return { id, 项 } }
    return null
  }

  function 夺到目标(参) {
    const 查 = 找目标(参)
    if (查 === null) return { ok: false, 错误: '没有这个浏览器页签（可能已经关掉了）。先用 browser_open 打开一个网页，或者指定 页签。' }
    if (查.项.可操作 !== true) return { ok: false, 错误: '这个页签现在只给用户看，长命不能操作。请用户在右侧这个浏览器页签上点「让长命操作」后再试。', 页签id: 查.id }
    return 查
  }

  function 挂调试(项) {
    const wc = 项.视图.webContents
    if (!wc.debugger.isAttached()) wc.debugger.attach('1.3')
    return wc.debugger
  }
  async function 限时(p, 毫秒, 话) {
    let 钟 = null
    const 超 = new Promise((_, 拒) => { 钟 = setTimeout(() => 拒(new Error(话 || '等太久')), 毫秒) })
    超.catch(() => {})
    try { return await Promise.race([p, 超]) } finally { if (钟 !== null) clearTimeout(钟) }
  }
  async function 发命令(项, 法, 参, 毫秒 = 15000) {
    const dbg = 挂调试(项)
    return await 限时(dbg.sendCommand(法, 参 || {}), 毫秒, '页面命令超时：' + 法)
  }
  async function 求值(项, 表达式, 毫秒 = 15000) {
    const r = await 发命令(项, 'Runtime.evaluate', { expression: 表达式, returnByValue: true, awaitPromise: true }, 毫秒)
    if (r && r.exceptionDetails) {
      const 说 = (r.exceptionDetails.exception && r.exceptionDetails.exception.description) || r.exceptionDetails.text || '页面脚本出错'
      throw new Error(说)
    }
    return r && r.result ? r.result.value : undefined
  }

  async function 带操作(id, 项, 做) {
    发事件(id, { 类型: '聚焦页签' })
    项.操作中 = true
    发事件(id, { 类型: '操作中', 开: true })
    try {
      return await 做(项.视图.webContents)
    } finally {
      项.操作中 = false
      发事件(id, { 类型: '操作中', 开: false })
    }
  }

  function 摘要们() {
    return [...池.entries()].map(([id, 项]) => ({
      id,
      标题: 安全标题(项.视图.webContents),
      地址: 项.地址,
      真的地址: 安全地址(项.视图.webContents),
      可操作: 项.可操作 === true,
      操作中: 项.操作中 === true,
      已显: 项.已显,
      框: 项.框,
    }))
  }

  async function 做打开(参) {
    const 规 = 规整地址(String(参?.地址 ?? ''))
    if (!规.ok) return { ok: false, 错误: 规.错误 }
    const 想可 = 参?.可操作 === true
    if (想可) {
      for (const [id, 项] of 池) {
        if (项.可操作 === true && 安全地址(项.视图.webContents) === 规.地址) {
          发事件(id, { 类型: '聚焦页签' })
          return { ok: true, 页签id: id, 地址: 规.地址, 标题: 安全标题(项.视图.webContents), 可操作: true }
        }
      }
    }
    命号 += 1
    const id = 'm' + Date.now().toString(36) + '-' + 命号
    const 项 = 建(id)
    项.地址 = 规.地址
    项.可操作 = 想可
    发({ 类型: '开页签', id, 地址: 规.地址, 标题: 规.地址, 来源: '长命', 可操作: 项.可操作, 状态: '载入中' })
    const 等 = 等载完(项.视图.webContents, 15000)
    try { 项.视图.webContents.loadURL(规.地址) } catch (e) { return { ok: false, 错误: String((e && e.message) || e) } }
    const 果 = await 等
    if (果.ok !== true) return { ok: false, 错误: '页面没载入成功：' + 果.错误, 页签id: id }
    return { ok: true, 页签id: id, 地址: 安全地址(项.视图.webContents) || 规.地址, 标题: 安全标题(项.视图.webContents), 可操作: 项.可操作 }
  }

  async function 做读(查, 参) {
    return await 带操作(查.id, 查.项, async (wc) => {
      const 上限 = Math.max(500, Math.min(20000, Number(参?.最多字) || 6000))
      const 果 = await 求值(查.项, 读表达式(上限))
      if (果 && 果.错) return { ok: false, 错误: '读页面出错：' + 果.错 }
      return {
        ok: true,
        页签id: 查.id,
        标题: (果 && 果.标题) || '',
        地址: (果 && 果.地址) || 安全地址(wc),
        文本: (果 && 果.文本) || '',
        截了: !!(果 && 果.截了),
        元素们: 果 && Array.isArray(果.元素们) ? 果.元素们 : [],
        滚动: (果 && 果.滚动) || null,
      }
    })
  }

  async function 做点(查, 参) {
    const 序号 = Number(参?.序号)
    const 有坐标 = 参?.x !== undefined && 参?.y !== undefined && Number.isFinite(Number(参.x)) && Number.isFinite(Number(参.y))
    if (!(Number.isInteger(序号) && 序号 > 0) && !有坐标) return { ok: false, 错误: '要点第几个元素（序号），或者给 x、y 坐标' }
    return await 带操作(查.id, 查.项, async (wc) => {
      let x = Number(参?.x)
      let y = Number(参?.y)
      let 描述 = ''
      if (!有坐标) {
        const 位 = await 求值(查.项, `(() => {
          const el = document.querySelector('[data-cm-idx="${序号}"]');
          if (!el) return null;
          el.scrollIntoView({ block: 'center', inline: 'center' });
          const r = el.getBoundingClientRect();
          const 文 = String(el.innerText || el.textContent || el.getAttribute('aria-label') || el.getAttribute('placeholder') || '').replace(/\\s+/g, ' ').trim().slice(0, 60);
          return { x: r.left + r.width / 2, y: r.top + r.height / 2, 文 };
        })()`)
        if (!位) return { ok: false, 错误: '找不到序号为 ' + 序号 + ' 的元素。页面可能变了，请先用 browser_read 重新读一遍再做。' }
        x = Number(位.x); y = Number(位.y); 描述 = 位.文 || ''
      }
      if (!Number.isFinite(x) || !Number.isFinite(y)) return { ok: false, 错误: '坐标不对' }
      await 发命令(查.项, 'Input.dispatchMouseEvent', { type: 'mouseMoved', x, y })
      await 发命令(查.项, 'Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1 })
      await 发命令(查.项, 'Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', buttons: 0, clickCount: 1 })
      await 等小段(250)
      if (查.项.载入中 || wc.isLoading()) await 等可能载入(wc, 查.项, 100)
      else await 等可能载入(wc, 查.项, 900)
      return { ok: true, 页签id: 查.id, 点了: 描述, 之后标题: 安全标题(wc), 之后地址: 安全地址(wc) }
    })
  }

  async function 做输(查, 参) {
    const 序号 = Number(参?.序号)
    if (!(Number.isInteger(序号) && 序号 > 0)) return { ok: false, 错误: '要给元素序号（先 browser_read 看元素清单）' }
    const 文字 = String(参?.文字 ?? '')
    const 清空 = 参?.清空 !== false
    const 回车 = 参?.回车 === true
    return await 带操作(查.id, 查.项, async (wc) => {
      const 位 = await 求值(查.项, `(() => {
        const el = document.querySelector('[data-cm-idx="${序号}"]');
        if (!el) return null;
        el.scrollIntoView({ block: 'center', inline: 'center' });
        el.focus();
        const 可写 = !!(el.isContentEditable || el.tagName === 'INPUT' || el.tagName === 'TEXTAREA');
        if (!可写) return { 不可写: true, 标签: el.tagName.toLowerCase() };
        if (${清空 ? 'true' : 'false'}) {
          if (el.select && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA')) { try { el.select(); } catch (e) {} }
          else if (el.isContentEditable) {
            const r = document.createRange(); r.selectNodeContents(el);
            const s = getSelection(); if (s) { s.removeAllRanges(); s.addRange(r); }
          }
        }
        return { 标签: el.tagName.toLowerCase() };
      })()`)
      if (!位) return { ok: false, 错误: '找不到序号为 ' + 序号 + ' 的元素。请先用 browser_read 重新读一遍。' }
      if (位.不可写) return { ok: false, 错误: '序号 ' + 序号 + ' 是 <' + 位.标签 + '>，不是能输入的地方。' }
      if (文字 !== '') {
        await 发命令(查.项, 'Input.insertText', { text: 文字 })
      } else if (清空) {
        await 发命令(查.项, 'Input.dispatchKeyEvent', { type: 'keyDown', key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8, nativeVirtualKeyCode: 8 })
        await 发命令(查.项, 'Input.dispatchKeyEvent', { type: 'keyUp', key: 'Backspace', code: 'Backspace', windowsVirtualKeyCode: 8, nativeVirtualKeyCode: 8 })
      }
      if (回车) {
        await 发命令(查.项, 'Input.dispatchKeyEvent', { type: 'keyDown', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13, text: '\r' })
        await 发命令(查.项, 'Input.dispatchKeyEvent', { type: 'keyUp', key: 'Enter', code: 'Enter', windowsVirtualKeyCode: 13, nativeVirtualKeyCode: 13 })
      }
      await 等小段(250)
      await 等可能载入(wc, 查.项, 回车 ? 900 : 300)
      const 值 = await 求值(查.项, `(() => {
        const el = document.querySelector('[data-cm-idx="${序号}"]');
        if (!el) return '';
        const v = el.value !== undefined && el.value !== null ? el.value : (el.innerText || '');
        return String(v).slice(0, 160);
      })()`)
      return { ok: true, 页签id: 查.id, 填了: 值 || '', 之后标题: 安全标题(wc), 之后地址: 安全地址(wc) }
    })
  }

  async function 做滚(查, 参) {
    const 方向 = String(参?.方向 ?? '下')
    const 号 = Number(参?.序号)
    const 量 = Math.max(60, Math.min(4000, Number(参?.量) || 600))
    return await 带操作(查.id, 查.项, async () => {
      if (Number.isInteger(号) && 号 > 0) {
        const 位 = await 求值(查.项, `(() => {
          const el = document.querySelector('[data-cm-idx="${号}"]');
          if (!el) return null;
          el.scrollIntoView({ block: 'center', inline: 'center' });
          return { x: Math.round(window.scrollX), y: Math.round(window.scrollY) };
        })()`)
        if (!位) return { ok: false, 错误: '找不到序号为 ' + 号 + ' 的元素，请先 browser_read 重新读一遍。' }
        return { ok: true, 页签id: 查.id, 位置: { x: 位.x, y: 位.y } }
      }
      const Δ = /^(上|向上|up)$/i.test(方向) ? -量 : 量
      const 果 = await 求值(查.项, `(() => {
        window.scrollBy(0, ${Δ});
        return { x: Math.round(window.scrollX), y: Math.round(window.scrollY), 高: Math.max(document.documentElement.scrollHeight, document.body ? document.body.scrollHeight : 0), 窗高: window.innerHeight };
      })()`)
      await 等小段(120)
      return { ok: true, 页签id: 查.id, 位置: { x: (果 && 果.x) || 0, y: (果 && 果.y) || 0 }, 页高: (果 && 果.高) || 0, 窗高: (果 && 果.窗高) || 0 }
    })
  }

  async function 做等(查, 参) {
    const 时限 = Math.max(500, Math.min(30000, Number(参?.时限) || 10000))
    const 文本 = 参?.文本 !== undefined && String(参.文本) !== '' ? String(参.文本) : ''
    const 选择器 = 参?.选择器 !== undefined && String(参.选择器) !== '' ? String(参.选择器) : ''
    const 要载完 = 参?.载入完成 === true || (文本 === '' && 选择器 === '')
    return await 带操作(查.id, 查.项, async () => {
      const 起 = Date.now()
      const 表达式 = '(() => {' +
        'const 文本 = ' + JSON.stringify(文本) + ';' +
        'const 选择器 = ' + JSON.stringify(选择器) + ';' +
        'const 要载完 = ' + (要载完 ? 'true' : 'false') + ';' +
        'try {' +
        'let 成 = true;' +
        'if (要载完) 成 = 成 && document.readyState === "complete";' +
        'if (选择器 !== "") 成 = 成 && !!document.querySelector(选择器);' +
        'if (文本 !== "") { const 全 = document.body ? document.body.innerText || "" : ""; 成 = 成 && 全.includes(文本); }' +
        'return { 成, 标题: document.title || "", 地址: location.href };' +
        '} catch (e) { return { 成: false, 错: String((e && e.message) || e) }; }' +
        '})()'
      while (Date.now() - 起 < 时限) {
        try {
          const 果 = await 求值(查.项, 表达式, 5000)
          if (果 && 果.成 === true) return { ok: true, 等到: true, 页签id: 查.id, 等了毫秒: Date.now() - 起, 标题: 果.标题 || '', 地址: 果.地址 || '' }
        } catch { /* 页面跳转中求值可能失败，接着等 */ }
        if (查.项.载入中 === true) { try { await 等小段(200) } catch {} }
        await 等小段(200)
      }
      const 要 = [文本 ? '文本「' + 文本 + '」' : '', 选择器 ? '选择器 ' + 选择器 : '', 要载完 ? '页面载完' : ''].filter(Boolean).join(' + ')
      return { ok: false, 错误: '等到头（' + 时限 + ' 毫秒）也没等到：' + 要, 页签id: 查.id, 等了毫秒: Date.now() - 起 }
    })
  }

  async function 做截(查, 参) {
    return await 带操作(查.id, 查.项, async (wc) => {
      const 命令 = { format: 'png', captureBeyondViewport: 参?.全页 === true }
      if (参?.全页 === true) {
        try {
          const 尺 = await 发命令(查.项, 'Page.getLayoutMetrics', {})
          const 大 = (尺 && 尺.contentSize) || (尺 && 尺.cssContentSize)
          if (大 && 大.width > 0 && 大.height > 0) {
            命令.clip = { x: 0, y: 0, width: Math.min(大.width, 4000), height: Math.min(大.height, 12000), scale: 1 }
          }
        } catch { delete 命令.clip }
      }
      const 果 = await 发命令(查.项, 'Page.captureScreenshot', 命令, 20000)
      const 图 = 果 && typeof 果.data === 'string' ? 果.data : ''
      if (图 === '') return { ok: false, 错误: '截图回来是空的' }
      return { ok: true, 页签id: 查.id, 标题: 安全标题(wc), 地址: 安全地址(wc), 图, mimeType: 'image/png' }
    })
  }

  async function 做导航(查, 参) {
    const 动作 = String(参?.动作 ?? '').toLowerCase()
    return await 带操作(查.id, 查.项, async (wc) => {
      if (动作 === 'go') {
        const 规 = 规整地址(String(参?.地址 ?? ''))
        if (!规.ok) return { ok: false, 错误: 规.错误 }
        查.项.地址 = 规.地址
        const 等 = 等载完(wc, 15000)
        try { wc.loadURL(规.地址) } catch (e) { return { ok: false, 错误: String((e && e.message) || e) } }
        const 果 = await 等
        if (果.ok !== true) return { ok: false, 错误: '页面没载入成功：' + 果.错误, 页签id: 查.id }
      } else if (动作 === 'back' || 动作 === 'forward') {
        try {
          const h = wc.navigationHistory
          if (动作 === 'back') { if (!h.canGoBack()) return { ok: false, 错误: '没有上一页了' }; h.goBack() }
          else { if (!h.canGoForward()) return { ok: false, 错误: '没有下一页了' }; h.goForward() }
        } catch (e) { return { ok: false, 错误: String((e && e.message) || e) } }
        await 等可能载入(wc, 查.项, 800)
      } else if (动作 === 'reload') {
        const 等 = 等载完(wc, 15000)
        wc.reload()
        await 等
      } else {
        return { ok: false, 错误: '不认识的导航动作：' + 动作 + '（用 go/back/forward/reload）' }
      }
      await 等小段(60)
      return { ok: true, 页签id: 查.id, 标题: 安全标题(wc), 地址: 安全地址(wc) }
    })
  }

  async function 做关(查) {
    const 项 = 查.项
    try { if (项.视图.webContents.debugger.isAttached()) 项.视图.webContents.debugger.detach() } catch {}
    const w = 取窗口()
    try { if (w && !w.isDestroyed()) w.contentView.removeChildView(项.视图) } catch {}
    try { 项.视图.webContents.close() } catch {}
    池.delete(查.id)
    发({ 类型: '关页签', id: 查.id })
    return { ok: true, 页签id: 查.id }
  }

  async function 执行(动作, 参 = {}) {
    try {
      if (动作 === '页签') return { ok: true, 页签们: 摘要们() }
      if (动作 === '打开') return await 做打开(参)
      const 查 = 夺到目标(参)
      if (查 && 查.ok === false) return 查
      if (动作 === '关') return await 做关(查)
      if (动作 === '导航') return await 做导航(查, 参)
      if (动作 === '读') return await 做读(查, 参)
      if (动作 === '点') return await 做点(查, 参)
      if (动作 === '输') return await 做输(查, 参)
      if (动作 === '滚') return await 做滚(查, 参)
      if (动作 === '等') return await 做等(查, 参)
      if (动作 === '截') return await 做截(查, 参)
      return { ok: false, 错误: '不认识的操作：' + 动作 }
    } catch (e) {
      return { ok: false, 错误: String((e && e.message) || e) }
    }
  }

  function 收尾() {
    for (const [id, 项] of 池) {
      try { if (项.视图.webContents.debugger.isAttached()) 项.视图.webContents.debugger.detach() } catch {}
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
    执行,
    摘要: 摘要们,
    取视图: (id) => { const 项 = 池.get(id); return 项 ? 项.视图 : null },
  }
}

module.exports = { 装浏览器, 分区名 }
