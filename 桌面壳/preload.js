// 壳和页面之间的一道小窗（2026-12-02 起；2026-12-25 加「用系统程序打开」与内嵌浏览器桥）
// 只做三件事：把拖进来的文件真实路径交给页面；请主进程用系统默认程序打开资料文件；内嵌浏览器页签的打开/显隐/框/导航。
const { contextBridge, webUtils, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('壳', {
  /** 传一个 File，回它在磁盘上的真实路径；拿不到就回空串 */
  本机路径(文件) {
    try {
      if (!文件 || typeof webUtils?.getPathForFile !== 'function') return ''
      return String(webUtils.getPathForFile(文件) || '')
    } catch {
      return ''
    }
  },
  /** 用系统默认程序打开（路径校验在主进程做：允许根内的资料文件） */
  打开文件(路径) {
    return ipcRenderer.invoke('壳:打开文件', String(路径 ?? ''))
  },
  /** 内嵌浏览器（M2）：一个页签对应一个 WebContentsView，界面只负责报框、显隐和地址栏 */
  浏览器: {
    开(id, 地址, 可操作) {
      return ipcRenderer.invoke('壳:浏览器打开', { id: String(id ?? ''), 地址: String(地址 ?? ''), 可操作: 可操作 === true })
    },
    设可操作(id, 可操作) {
      return ipcRenderer.invoke('壳:浏览器可操作', { id: String(id ?? ''), 可操作: 可操作 === true })
    },
    设可见(id, 示) {
      return ipcRenderer.invoke('壳:浏览器显示', { id: String(id ?? ''), 示: !!示 })
    },
    设框(id, 框) {
      const b = 框 || {}
      return ipcRenderer.invoke('壳:浏览器框', {
        id: String(id ?? ''),
        框: { x: Number(b.x) || 0, y: Number(b.y) || 0, w: Number(b.w) || 0, h: Number(b.h) || 0 },
      })
    },
    导航(id, 动作, 地址) {
      return ipcRenderer.invoke('壳:浏览器导航', {
        id: String(id ?? ''),
        动作: String(动作 ?? ''),
        地址: 地址 === undefined || 地址 === null ? '' : String(地址),
      })
    },
    关(id) {
      return ipcRenderer.invoke('壳:浏览器关', { id: String(id ?? '') })
    },
    监听(回调) {
      if (typeof 回调 !== 'function') return () => {}
      const 听 = (_e, 数据) => { try { 回调(数据) } catch { /* 界面自己的错不传到壳 */ } }
      ipcRenderer.on('壳:浏览器事件', 听)
      return () => { try { ipcRenderer.removeListener('壳:浏览器事件', 听) } catch { /* 已经没了 */ } }
    },
  },
  是壳: true,
})
