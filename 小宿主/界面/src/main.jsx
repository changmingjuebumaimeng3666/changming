// 关掉浏览器的滚动恢复（2026-12-02）：强刷时它会跟「先到底」打架
try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual' } catch (e) { 静默(e, 'main') }

import React from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.jsx'
import { 静默 } from './静默.js'

function 报(标题, 错) {
  const d = document.createElement('pre')
  d.style.cssText = 'color:#d97b7b;background:#1e1618;border:1px solid #4a2b2b;padding:16px;margin:16px;border-radius:8px;white-space:pre-wrap;font:13px/1.6 monospace'
  d.textContent = 标题 + '：' + (错?.stack ?? 错?.message ?? String(错))
  document.body.appendChild(d)
}

window.addEventListener('error', (e) => 报('脚本出错', e.error ?? e.message))
window.addEventListener('unhandledrejection', (e) => 报('异常', e.reason))

// 装插件（2026-12-03）：装挂了只丢那一项能力，界面照起
// 装语音插件（2026-12-03）：开关关着就不装；装挂了只丢声音
// 语音插件由清单加载

try {
  const 根 = document.getElementById('root')
  if (!根) throw new Error('找不到 #root')
  根.innerHTML = ''
  createRoot(根).render(React.createElement(App))
} catch (e) {
  报('界面没起来', e)
}

