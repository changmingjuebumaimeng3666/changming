// 壳和页面之间的一道小窗（2026-12-02）
// 只做一件事：把拖进来的文件，真实路径交给页面。
// 浏览器给不了路径，Electron 能给——这是打包之后最实在的好处。
const { contextBridge, webUtils } = require('electron')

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
  是壳: true,
})
