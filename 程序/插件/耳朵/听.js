// 听音频（2026-11-30）
//
// 本地转写：ffmpeg 把音频转成 16k 单声道，再用 sherpa-onnx 跑 SenseVoice 模型。
// 不花一分钱，不联网。
//
// 核心不依赖具体库：识别器由宿主注入（宿主的 node_modules 里有 sherpa-onnx）。

import { execFileSync } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 静默 } from '../../核心/日志.js'

/** 宿主注入：给模型目录，返回一个 { 转写(samples) } 的东西。 */
let 造识别器 = null
/** ffmpeg 在哪。宿主可以改。 */
let ffmpeg = join(process.env.USERPROFILE ?? '', '.dsh', 'tools', 'ffmpeg', 'bin', 'ffmpeg.exe')

export function 设识别器(造) {
  造识别器 = typeof 造 === 'function' ? 造 : null
}

export function 设ffmpeg(路径) {
  if (typeof 路径 === 'string' && 路径 !== '' && existsSync(路径)) ffmpeg = 路径
}

export function 能听吗() {
  return 造识别器 !== null && existsSync(ffmpeg)
}

/** 用 ffmpeg 把任意音视频转成 16k 单声道 s16le 的裸数据。 */
function 转成裸PCM(文件, 出到) {
  execFileSync(
    ffmpeg,
    ['-hide_banner', '-loglevel', 'error', '-y', '-i', 文件, '-vn', '-ac', '1', '-ar', '16000', '-f', 's16le', 出到],
    { stdio: 'ignore', timeout: 300000, windowsHide: true },
  )
  const 原始 = readFileSync(出到)
  const 数 = new Int16Array(原始.buffer, 原始.byteOffset, Math.floor(原始.length / 2))
  const 浮 = new Float32Array(数.length)
  for (let i = 0; i < 数.length; i += 1) 浮[i] = 数[i] / 32768
  return 浮
}

/**
 * 转写一段音频（也能直接吃视频里的音轨）。
 * @param {string} 文件
 * @param {object} 选项 { 模型目录 }
 * @returns {Promise<{ok:boolean, 文本?:string, 错误?:string, 秒数?:number}>}
 */
export async function 听(文件, 选项 = {}) {
  if (造识别器 === null) return { ok: false, 错误: '听不了：识别器还没接上（宿主没注入 sherpa）' }
  if (!existsSync(String(文件))) return { ok: false, 错误: `没有这个文件：${文件}` }
  if (!existsSync(ffmpeg)) return { ok: false, 错误: `听不了：找不到 ffmpeg（${ffmpeg}）` }

  const 临时 = mkdtempSync(join(tmpdir(), 'changming-hear-'))
  const 裸 = join(临时, 'a.pcm')
  try {
    const 样本 = 转成裸PCM(String(文件), 裸)
    if (样本.length === 0) return { ok: false, 错误: '这段没有声音（可能是无声视频或者文件坏了）' }
    const 识别器 = await 造识别器(选项.模型目录)
    const 文本 = String((await 识别器.转写(样本)) ?? '').trim()
    if (文本 === '') return { ok: false, 错误: '转出来是空的（可能是静音、噪声，或者不是人说话）' }
    return { ok: true, 文本, 秒数: Math.round(样本.length / 16000) }
  } catch (e) {
    return { ok: false, 错误: String(e?.message ?? e) }
  } finally {
    try { rmSync(临时, { recursive: true, force: true }) } catch (e) { 静默(e, '听') }
  }
}
