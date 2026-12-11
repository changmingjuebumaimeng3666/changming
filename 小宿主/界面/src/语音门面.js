// 语音门面（2026-12-03 插件化后）
//
// 壳不再直接 import 语音模块，只问「有没有插件注册了『念』这个服务」。
// 没有（插件没装、装挂了）就什么都不做——对话照常，最多没声音。

import { 取服务 } from './挂点.jsx'
import { 静默 } from './静默.js'

const 空 = {
  切句: (文) => ({ 整句们: [], 剩下: String(文 ?? '') }),
  排队念: () => {},
  停播放: () => {},
  设报语音错: () => {},
  探针: () => '',
}

function 拿() {
  try {
    return 取服务('念') ?? null
  } catch {
    return null
  }
}

export function 切句(文) {
  const 服 = 拿()
  if (服 === null) return 空.切句(文)
  try { return 服.切句(文) } catch (e) { 报('切句', e); return 空.切句(文) }
}

export function 排队念(句) {
  const 服 = 拿()
  if (服 === null) return
  try { 服.排队念(句) } catch (e) { 报('念', e) }
}

export function 停播放() {
  const 服 = 拿()
  if (服 === null) return
  try { 服.停播放() } catch (e) { 静默(e, '语音门面') }
}

export function 设报语音错(f) {
  const 服 = 拿()
  if (服 === null) return
  try { 服.设报语音错(f) } catch (e) { 静默(e, '语音门面') }
}

export function 念得怎么样() {
  const 服 = 拿()
  if (服 === null) return '（语音插件没装）'
  try { return 服.探针() } catch { return '' }
}

export function 语音状态() {
  return 拿() === null ? '插件没装' : '正常'
}

let 报过 = ''
function 报(名, e) {
  const 话 = 名 + '：' + (e?.message ?? e)
  if (报过 === 话) return
  报过 = 话
  try { console.log('[语音] ' + 话) } catch (e) { 静默(e, '语音门面') }
}
