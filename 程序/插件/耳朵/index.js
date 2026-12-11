// 插件 · 耳朵（2026-12-04）
// 从内核搬出来：SenseVoice 识别器、ffmpeg 转码、read_audio 工具，全在这。
// 内核只问根上的 耳朵 服务：能听吗、听(路径)。
import { existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { pathToFileURL, fileURLToPath } from 'node:url'
import { 听, 能听吗, 设识别器 } from './听.js'

export const 名 = '耳朵'
export const 说明 = '音视频转文字（本地 SenseVoice + 工具 read_audio）'

// 位置从自己的字节推（2026-12-11）：插件不该知道自己在哪个盘。
// 这个文件在 程序/插件/耳朵/，往上三层就是长命根。
const 长命根 = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
const 宿主根 = join(长命根, '小宿主')
const 模型目录 = join(宿主根, '模型', 'sensevoice')

async function 接上(记) {
  try {
    const 包 = join(宿主根, 'node_modules', 'sherpa-onnx', 'index.js')
    if (!existsSync(包)) {
      记('没有 sherpa-onnx，先不听')
      return false
    }
    const sherpa = (await import(pathToFileURL(包).href)).default ?? (await import(pathToFileURL(包).href))
    const 模型 = join(模型目录, 'model.int8.onnx')
    const 词表 = join(模型目录, 'tokens.txt')
    if (!existsSync(模型) || !existsSync(词表)) {
      记('模型文件不全，先不听：' + 模型目录)
      return false
    }
    let 识别器 = null
    设识别器(async () => {
      if (识别器 !== null) return 识别器
      const r = sherpa.createOfflineRecognizer({
        featConfig: { sampleRate: 16000, featureDim: 80 },
        modelConfig: {
          senseVoice: { model: 模型, language: 'auto', useInverseTextNormalization: 1 },
          词表: undefined,
          tokens: 词表,
          provider: 'cpu',
          numThreads: 2,
          debug: 0,
        },
      })
      识别器 = {
        转写(样本) {
          const 流 = r.createStream()
          流.acceptWaveform(16000, 样本)
          r.decode(流)
          return r.getResult(流).text ?? ''
        },
      }
      return 识别器
    })
    记('接上了：' + 模型目录)
    return true
  } catch (e) {
    记('接不上：' + (e?.message ?? e))
    return false
  }
}

export default {
  inject: ['tools'],

  apply(ctx, config = {}) {
    const Service = config?.Service
    const 记 = typeof config?.记 === 'function' ? config.记 : () => {}
    if (typeof Service !== 'function') {
      记('没有 Service 基类，耳朵插件不挂')
      return
    }

    // 先接识别器（异步，不挡挂载）
    接上(记)

    class 耳朵服务 extends Service {
      constructor(子根) {
        super(子根, '耳朵')
      }
      能听() {
        return 能听吗()
      }
      听(路径, 选项) {
        return 听(String(路径), 选项 ?? { 语言: 'zh' })
      }
    }
    ctx.plugin(耳朵服务)

    const 卸 = ctx.tools.注册(
      {
        name: 'read_audio',
        description: '把一段音频（或视频里的音轨）转成文字读进来。',
        parameters: {
          type: 'object',
          properties: {
            path: { type: 'string', description: '音频路径（wav/mp3/m4a/ogg 等）' },
          },
          required: ['path'],
        },
      },
      async ({ path }) => {
        try {
          const r = await 听(String(path), { 语言: 'zh' })
          if (!r || r.ok !== true) return '听不了：' + (r?.错误 ?? '不知道为啥')
          return `（这段约 ${r.秒数} 秒）转出来的文字：\n` + String(r.文本 ?? '')
        } catch (e) {
          return '听不了：' + (e?.message ?? e)
        }
      },
      { 用法: '要听音频用 read_audio；它是本地转写，不花钱。', 超时: 300000 }
    )

    ctx.effect(() => 卸)
    记('read_audio 已由插件注册')
  },
}
