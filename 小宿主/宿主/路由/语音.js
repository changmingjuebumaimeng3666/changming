// 宿主 · 路由 · 语音（2026-12-04 从 server.js 抽出来）
// 听：页面录一段音，交给耳朵插件转字。说：把一段话交给语音插件念出来。
// 这一域不直接碰 Breeze，全走根上的服务；插件没挂上就如实报。
import { join } from 'node:path'
import { mkdirSync, writeFileSync, unlinkSync } from 'node:fs'
import { 静默 } from '../../../程序/核心/日志.js'

export function 注册语音(表, 依赖) {
  const { 取根, 工作篮, 位置, readBody } = 依赖

  表.登记('/listen', async (req, res) => {
    try {
      const 根 = 取根()
      if (根?.耳朵?.能听 ? 根.耳朵.能听() !== true : true) throw new Error('耳朵还没接上')
      const 块们 = []
      await new Promise((好, 坏) => {
        req.on('data', (b) => 块们.push(b))
        req.on('end', 好)
        req.on('error', 坏)
      })
      const 音 = Buffer.concat(块们)
      if (音.length < 1000) throw new Error('录的东西太短')
      const 戳 = Date.now()
      const 入 = join(工作篮, '.临时', 'mic-' + 戳 + '.webm')
      mkdirSync(join(工作篮, '.临时'), { recursive: true })
      writeFileSync(入, 音)
      if (!根?.耳朵?.听) throw new Error('耳朵插件没挂上')
      const 果 = await 根.耳朵.听(入, { 语言: 'zh' })
      try { unlinkSync(入) } catch (e) { 静默(e, '语音') }
      const 文 = String(果?.文本 ?? 果?.text ?? '').trim()
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, 文本: 文, 字: 文.length }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })

  表.登记('/speak', async (req, res) => {
    try {
      const body = await readBody(req).catch(() => ({}))
      const 文 = String(body?.文本 ?? '').slice(0, 4000)
      if (文.trim() === '') {
        res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, 错误: '没给要念的话' }))
        return
      }
      const 根 = 取根()
      const 合 = 根?.语音合成 ?? 根?.服务?.语音合成
      if (合 && typeof 合.合成 === 'function') {
        const 音 = await 合.合成(文)
        if (音 !== null && 音 !== undefined) {
          res.writeHead(200, { 'content-type': 'audio/mpeg', 'content-length': 音.byteLength })
          res.end(Buffer.from(音))
          return
        }
      }
      // 插件没合成出东西：退回直接问本机语音服务，别让人没声音
      const 语音地址 = String(位置.语音服务 ?? 'http://127.0.0.1:7870')
      const r = await fetch(语音地址 + '/v1/audio/speech', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          model: String(位置.语音模型 ?? 'breeze-tts-2'),
          voice: String(位置.语音音色 ?? 'breeze'),
          input: 文,
          response_format: String(位置.语音格式 ?? 'mp3'),
        }),
      })
      if (!r.ok) {
        const 错 = await r.text()
        res.writeHead(502, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: false, 错误: '语音服务回了 ' + r.status + '：' + 错.slice(0, 150) }))
        return
      }
      const 音 = Buffer.from(await r.arrayBuffer())
      res.writeHead(200, { 'content-type': r.headers.get('content-type') ?? 'audio/mpeg', 'cache-control': 'no-store' })
      res.end(音)
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })
}
