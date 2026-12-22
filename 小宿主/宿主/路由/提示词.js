// 宿主 · 路由 · 提示词（2026-12-22）
//
// 读写蒸法提示词：列出、写、恢复默认。
// 改的是 人设层（这台机器自己的），存在 家\提示词\ 下，不进版本库；
// 代码里的默认是 中性的机制层，进版本库。
//
// 只碰提示词文件，不碰对话与账本。
import { 列提示词, 写提示词, 清提示词 } from '../../../程序/核心/提示词库.js'
import { 提示词目录 } from '../../../程序/核心/路径.js'

export function 注册提示词(表, 依赖) {
  const { readBody, archiveRoot } = 依赖

  const 回 = (res, 码, 内容) => {
    res.writeHead(码, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify(内容))
  }

  表.登记('/prompts', async (req, res) => {
    try {
      回(res, 200, {
        ok: true,
        目录: 提示词目录(archiveRoot),
        提示词们: 列提示词(archiveRoot),
      })
    } catch (error) {
      回(res, 500, { ok: false, 错误: String(error?.message ?? error) })
    }
  })

  表.登记('/prompts/save', async (req, res) => {
    try {
      const body = await readBody(req).catch(() => ({}))
      const 名 = String(body?.名 ?? '').trim()
      const 文本 = String(body?.文本 ?? '')
      if (名 === '') throw new Error('没说要改哪一条')
      const 结果 = 写提示词(archiveRoot, 名, 文本)
      回(res, 200, { ok: true, ...结果 })
    } catch (error) {
      回(res, 400, { ok: false, 错误: String(error?.message ?? error) })
    }
  })

  表.登记('/prompts/reset', async (req, res) => {
    try {
      const body = await readBody(req).catch(() => ({}))
      const 名 = String(body?.名 ?? '').trim()
      if (名 === '') throw new Error('没说恢复哪一条')
      const 结果 = 清提示词(archiveRoot, 名)
      回(res, 200, { ok: true, ...结果 })
    } catch (error) {
      回(res, 400, { ok: false, 错误: String(error?.message ?? error) })
    }
  })
}
