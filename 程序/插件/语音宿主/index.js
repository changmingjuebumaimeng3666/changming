// 插件 · 语音宿主（2026-12-04 改成 Cordis 插件 + 注册工具）
//
// 挂上之后做三件事：
//   1. 根上放一个服务 ctx.语音合成（给一段字，还一段音频）；
//   2. 给模型一个工具「语音合成」：把一段字合成成 mp3 文件，返回路径；
//   3. 看着 7870 那个朗读桥：没了就自己拉起来，每 60 秒看一次。
//
// 规矩：只跟本机说话；插件卸了，桥收掉、工具撤掉（工具挂在 ctx.effect 上）。
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { spawn } from 'node:child_process'
import http from 'node:http'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { 静默 } from '../../核心/日志.js'

export const 名 = '语音合成'
export const 说明 = '本机语音：根上服务 + 语音合成工具 + 看护朗读桥'

// 位置从自己的字节推（2026-12-11）：插件不该知道自己在哪个盘。
const 长命根 = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
const 桥目录 = join(长命根, '程序', '工具')
const 桥脚本 = join(桥目录, 'tts桥.cjs')
const 出声目录 = join(长命根, '工作篮', '语音')

function 读配置(路径) {
  try {
    return JSON.parse(readFileSync(路径, 'utf8').replace(/^\uFEFF/, ''))
  } catch {
    return {}
  }
}

function 探(端口, 路径 = '/v1/models', 超时 = 1200) {
  return new Promise((好) => {
    const req = http.get({ host: '127.0.0.1', port: 端口, path: 路径, timeout: 超时 }, (r) => {
      r.resume()
      好(r.statusCode >= 200 && r.statusCode < 500)
    })
    req.on('error', () => 好(false))
    req.on('timeout', () => { try { req.destroy() } catch (e) { 静默(e, '插件') }; 好(false) })
  })
}

export default {
  // 要工具和它的服务，就得先声明；第一次没写这行，Cordis 直接不给
  inject: ['tools'],

  apply(ctx, config = {}) {
    const Service = config?.Service
    const 记 = typeof config?.记 === 'function' ? config.记 : () => {}
    if (typeof Service !== 'function') {
      记('没有拿到 Service 基类，插件不挂')
      return
    }

    const 配置 = 读配置(join(长命根, '小宿主', '配置.json'))
    const 地址 = String(配置?.语音服务 ?? 'http://127.0.0.1:7870').replace(/\/$/, '')
    const 模型 = String(配置?.语音模型 ?? 'breeze-tts-2')
    const 音色 = String(配置?.语音音色 ?? 'breeze')
    const 格式 = String(配置?.语音格式 ?? 'mp3')

    // ── 桥看护：插件在，桥就在 ────────────────────────────
    let 桥进程 = null
    let 桥定时 = null
    let 说过没配置 = false
    const 桥配置 = join(桥目录, 'tts桥配置.json')

    async function 看桥() {
      try {
        if (await 探(7870)) return
        if (桥进程 !== null) return
        // 配置不进版本库：没这份就别拉桥，只提示一次，别每分钟刷屏。
        if (!existsSync(桥配置)) {
          if (!说过没配置) { 记('没有 tts桥配置.json，语音合成先不拉桥（按 tts桥配置.example.json 填一份再开）'); 说过没配置 = true }
          return
        }
        桥进程 = spawn(process.execPath, [桥脚本], { cwd: 桥目录, windowsHide: true, stdio: 'ignore' })
        桥进程.on('exit', (码) => { 记('朗读桥退出 码=' + 码); 桥进程 = null })
        桥进程.on('error', (e) => { 记('朗读桥拉不起来：' + (e?.message ?? e)); 桥进程 = null })
        记('已拉起朗读桥（7870）')
      } catch (e) {
        记('看桥出错：' + (e?.message ?? e))
      }
    }

    看桥()
    桥定时 = setInterval(() => { 看桥() }, 60000)
    ctx.effect(() => { try { if (桥定时 !== null) clearInterval(桥定时) } catch (e) { 静默(e, '插件') } })
    ctx.effect(() => { try { if (桥进程 !== null) 桥进程.kill() } catch (e) { 静默(e, '插件') } })

    // ── 合成：服务和工具共用一条路 ────────────────────────
    async function 合成音频(文本) {
      const 文 = String(文本 ?? '').trim()
      if (文 === '') return null
      try {
        const r = await fetch(地址 + '/v1/audio/speech', {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ model: 模型, voice: 音色, input: 文.slice(0, 2000), response_format: 格式 }),
        })
        if (!r.ok) {
          记('合成失败：' + r.status)
          return null
        }
        return Buffer.from(await r.arrayBuffer())
      } catch (e) {
        记('合成出错：' + (e?.message ?? e))
        return null
      }
    }

    // ── 服务：ctx.语音合成 ───────────────────────────────
    class 语音合成服务 extends Service {
      constructor(子根) {
        super(子根, '语音合成')
      }
      async 合成(文本) {
        const 块 = await 合成音频(文本)
        return 块 === null ? null : 块.buffer.slice(块.byteOffset, 块.byteOffset + 块.byteLength)
      }
    }
    ctx.plugin(语音合成服务)

    // ── 工具：把话合成成文件 ─────────────────────────────
    const 卸工具 = ctx.tools.注册(
      {
        name: 'speak',
        description: '把一段中文合成成语音文件（mp3），返回保存路径',
        parameters: {
          type: 'object',
          properties: {
            文本: { type: 'string', description: '要念出来的中文文本，建议不超过 500 字' },
          },
          required: ['文本'],
        },
      },
      async (参数) => {
        const 文 = String(参数?.文本 ?? '').trim()
        if (文 === '') return '没给文本'
        const 块 = await 合成音频(文)
        if (块 === null) return '合成失败：本机语音服务没回音频'
        try {
          mkdirSync(出声目录, { recursive: true })
          const 名 = '合成-' + new Date().toISOString().replace(/[:.]/g, '-') + '.mp3'
          const 全 = join(出声目录, 名)
          writeFileSync(全, 块)
          return '已合成：' + 全 + '（' + Math.round(块.length / 1024) + ' KB）'
        } catch (e) {
          return '合成好了但存盘失败：' + (e?.message ?? e)
        }
      },
      { 用法: '要给人听一段话、或需要音频文件时用。只给文本，不要自己编路径。', 超时: 60000 }
    )
    ctx.effect(() => 卸工具)

    记('语音合成 已挂到根上（服务 + 工具）')
  },
}
