// 引导脚本（2026-12-11）
// 原先写在 index.html 里，为了能开 CSP（禁止内联脚本）搬到这个文件。
// 只做四件事：定接口根、兜住页面脚本的错、关掉浏览器滚动恢复、bundle 没跑起来时给个提示。
;(function () {
  window.process = { env: { NODE_ENV: 'production' } }
  // 接口根：空 = 跟页面同源（网页打开就是这样）。
  // 将来打包成 app、页面从本地文件加载时，改成 'http://127.0.0.1:<端口>' 即可，别处不用动。
  window.__API_BASE__ = ''
  try { if ('scrollRestoration' in history) history.scrollRestoration = 'manual' } catch (e) { /* 引导脚本跑在主包之前，这里失败也不能挡页面 */ }
  try { window.scrollTo(0, 0) } catch (e) { /* 同上：滚动失败不是事 */ }

  function 报错框(标题, 内容) {
    var d = document.createElement('pre')
    d.style.cssText = 'color:#d97b7b;background:#1e1618;border:1px solid #4a2b2b;padding:16px;margin:16px;border-radius:8px;white-space:pre-wrap;font:13px/1.6 monospace'
    d.textContent = 标题 + '：' + 内容
    document.body.appendChild(d)
  }
  window.addEventListener('error', function (e) {
    报错框('页面脚本出错', (e.message || e.error) + ' @ ' + (e.filename || '') + ':' + (e.lineno || ''))
  })
  window.addEventListener('unhandledrejection', function (e) {
    var r = e.reason
    报错框('未接住的异常', (r && (r.stack || r.message)) || String(r))
  })
  setTimeout(function () {
    var b = document.getElementById('boot')
    if (!b) return
    b.textContent = '界面脚本没跑起来（两秒后 #root 里还是这句）。可能 bundle.js 没加载，或执行时报错但没被捕获。'
    b.style.color = '#d9a566'
  }, 2000)
})()
