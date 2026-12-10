// 宿主 · 位置（2026-12-04 从 server.js 抽出来）
// 只干一件事：算出这间屋子在哪儿、配置写了什么。不碰任何业务。
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

export const ROOT = dirname(dirname(fileURLToPath(import.meta.url)))

/**
 * 位置全从 配置.json 读。以前写死在代码里，搬盘要一条条改，准漏。
 * 整份透传：配置里写什么，外面就能读到什么。
 */
export function 读位置() {
  const 默认 = {
    记忆根: join(ROOT, '..', '记忆'),
    搬家根: join(ROOT, '..', '程序'),
    地盘: join(ROOT, '..', '工作篮'),
    允许根: join(ROOT, '..'),
    端口: 8123,
  }
  try {
    const 原文 = readFileSync(join(ROOT, '配置.json'), 'utf8').replace(/^\uFEFF/, '')
    const 原始 = JSON.parse(原文)
    return { ...默认, ...原始, 端口: Number(原始.端口) || 默认.端口 }
  } catch {
    return 默认
  }
}
