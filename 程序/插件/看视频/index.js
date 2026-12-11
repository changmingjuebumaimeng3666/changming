// 插件 · 看视频（2026-12-07）
// 把 B 站视频抓成本地素材：下载、抽帧、本地转写、抓评论。
// 干活的脚本在工作篮\工具\看视频.mjs（从老宅那份改过来的），这个插件只做两件事：登记工具、把结果带回上下文。
import { spawnSync } from 'node:child_process'
import { readFileSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { 静默 } from '../../核心/日志.js'

export const 名 = '看视频'
export const 说明 = 'B 站视频：搜索 / 抓下来抽帧转写'

// 位置从自己的字节推（2026-12-11）：插件不该知道自己在哪个盘。
const 长命根 = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..')
const 脚本 = join(长命根, '工作篮', '工具', '看视频.mjs')
const 节点 = join(长命根, 'nodejs', 'node.exe')

function 跑(参数, 超时 = 600000) {
  const r = spawnSync(节点, [脚本, ...参数], { encoding: 'utf8', timeout: 超时, maxBuffer: 1024 * 1024 * 32 })
  return { 出: String(r.stdout ?? ''), 错: String(r.stderr ?? ''), 码: r.status }
}

export default {
  inject: ['tools'],
  apply(ctx, config = {}) {
    const 记 = typeof config?.记 === 'function' ? config.记 : () => {}
    ctx.tools.注册(
      {
        name: 'watch_video',
        description: '看 B 站视频：给关键词就搜索，给 BV 号或链接就下载、抽帧、本地转写、抓前排评论。',
        parameters: {
          type: 'object',
          properties: {
            keyword: { type: 'string', description: '要搜什么（跟链接二选一）' },
            url: { type: 'string', description: 'BV 号或视频链接（跟关键词二选一）' },
            count: { type: 'number', description: '搜索条数，默认 8' },
          },
          required: [],
        },
      },
      async ({ keyword: 关键词, url: 链接, count: 条数 }) => {
        const 要抓 = String(链接 ?? '').trim()
        const 要搜 = String(关键词 ?? '').trim()
        if (要抓 === '' && 要搜 === '') return '给个关键词或者链接。'

        const r = 要抓 !== '' ? 跑(['fetch', 要抓]) : 跑(['search', 要搜, String(Number(条数) || 8)], 120000)
        if (r.码 !== 0 && r.出.trim() === '') return '脚本没跑起来：' + (r.错 || ('退出码 ' + r.码))

        let j = null
        try { j = JSON.parse(r.出) } catch (e) { 静默(e, '插件') }
        if (j === null) return r.出.slice(0, 1500)
        if (j.ok !== true) return '没成：' + (j.message ?? j.stage ?? '不知道什么原因') + '（code ' + (j.code ?? '?') + '）'

        if (要抓 === '') {
          const 行 = (j.list ?? []).map((v, i) => `${i + 1}. ${v.title} ｜ ${v.author} ｜ ${v.duration} ｜ ${v.bvid}`)
          return '搜到 ' + (j.list ?? []).length + ' 条：\n' + 行.join('\n')
        }

        // 抓下来的：给路径 + 转写开头
        const 转写 = j.dir ? j.dir + '\\transcript.txt' : ''
        let 摘 = ''
        try {
          if (转写 !== '' && existsSync(转写)) 摘 = readFileSync(转写, 'utf8').replace(/\s+/g, ' ').trim().slice(0, 1200)
        } catch (e) { 静默(e, '插件') }
        return [
          '抓到了：' + j.title,
          '时长 ' + j.duration + ' 秒，抽了 ' + j.frameCount + ' 帧，评论 ' + j.commentCount + ' 条',
          '目录：' + j.dir,
          '帧：' + j.frames,
          摘 === '' ? '转写：没出（asr 没跑成或者没有音轨）' : '转写开头：' + 摘,
        ].join('\n')
      },
      // 下载 + 抽帧 + 转写，给足时间；工具超时太短会在半路被掐
      { 用法: '要看 B 站视频时用 watch_video；给关键词先搜，给链接直接抓。', 超时: 900000 },
    )
    记('看视频 已注册 watch_video')
  },
}
