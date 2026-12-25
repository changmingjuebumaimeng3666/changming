// 壳和页面之间的一道小窗（2026-12-02；2026-12-25 加「用系统程序打开」）
// 只做两件事：把拖进来的文件真实路径交给页面；请主进程用系统默认程序打开一份资料文件。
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
  是壳: true,
})
