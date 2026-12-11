// 插件 SDK（2026-12-01）：插件不自己引 React，从这儿拿，保证跟壳共用一份。
import * as React本体 from 'react'
import { 挂, 注册服务, 卸服务, 取服务 } from './挂点.jsx'
import { 静默 } from './静默.js'

export function 建SDK() {
  const sdk = {
    React: React本体,
    useState: React本体.useState,
    useEffect: React本体.useEffect,
    useRef: React本体.useRef,
    useCallback: React本体.useCallback,
    memo: React本体.memo,
    挂,
    注册服务,
    卸服务,
    取服务,
  }
  try { window.__UI__ = sdk } catch (e) { 静默(e, '插件SDK') }
  return sdk
}
