// 沙箱策略（2026-12-06）
// 一次调用一份策略：模式、工作区根、额外可写根、会话号、临时区。
// 执行器只认这份，不读全局配置——两次调用不会互相污染；提权也只放宽这一趟。

import { join, resolve } from 'node:path'
import { mkdirSync, existsSync } from 'node:fs'

/** 默认模式：read-only | workspace-write */
let 默认模式 = 'workspace-write'

export function 设默认模式(模式) {
  if (模式 === 'read-only' || 模式 === 'workspace-write') 默认模式 = 模式
}

export function 看默认模式() {
  return 默认模式
}

/** 规范化路径：解析 ..、统一分隔符、去掉末尾斜杠。 */
export function 规范化(路径) {
  return resolve(String(路径 ?? '')).replace(/[\\/]+$/, '')
}

/** 子路径判定：必须是同一棵树下（不做字符串前缀骗术）。 */
export function 在根内(路径, 根) {
  const p = 规范化(路径)
  const r = 规范化(根)
  return p === r || p.toLowerCase().startsWith(r.toLowerCase() + '\\')
}

/**
 * 解析一份执行策略。
 * @param {object} 请求 { 根?:string, 会话?:string, 模式?:string, 额外根?:string[], 临时根?:string }
 */
export function 解析策略(请求 = {}) {
  const 根 = 规范化(请求.根 ?? process.env.搬家地盘 ?? 'E:/长命/工作篮')
  const 模式 = 请求.模式 === 'read-only' ? 'read-only' : (请求.模式 === 'workspace-write' ? 'workspace-write' : 默认模式)
  const 会话号 = String(请求.会话 ?? '默认')

  // 额外可写根只对 workspace-write 生效；read-only 下忽略。
  const 额外 = 模式 === 'workspace-write' && Array.isArray(请求.额外根)
    ? 请求.额外根.map(规范化).filter((x) => x !== '' && !在根内(x, 根))
    : []

  // 私有临时区：放家底下，自己看护；不存在就建，绝不报“沙箱不可用”。
  let 临时区 = null
  if (模式 === 'workspace-write') {
    const 临时根 = 规范化(请求.临时根 ?? process.env.搬家临时根 ?? 'E:/长命/临时')
    const 目标 = join(临时根, '会话-' + 会话号.replace(/[^\w\u4e00-\u9fa5-]/g, '_'))
    try {
      if (!existsSync(目标)) mkdirSync(目标, { recursive: true })
      临时区 = 目标
    } catch {
      临时区 = null // 建不出来就不给临时写，不降级成无隔离
    }
  }

  return { 模式, 工作区根: 根, 额外可写根: 额外, 会话号, 临时区 }
}

/** 把策略翻成执行器参数。 */
export function 策略转参数(策略) {
  const 参 = ['--模式', 策略.模式, '--工作区', 策略.工作区根]
  for (const 根 of 策略.额外可写根 ?? []) 参.push('--额外根', 根)
  if (策略.临时区) 参.push('--额外根', 策略.临时区)
  return 参
}
