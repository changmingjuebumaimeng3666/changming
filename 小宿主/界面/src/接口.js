// 请求口子（2026-12-01 从 App.jsx 抽出来）：所有请求都走这一个前缀。
// 将来打包成 app，只要改 index.html 里的 window.__API_BASE__，代码一个字不用动。
export const 接口 = (p) => (window.__API_BASE__ ?? '') + p
