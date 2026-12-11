// 插件 · 闹钟（2026-12-08）
// 干什么：给长命一个 set_next_wake，自己定“下次什么时候醒”。
// 为什么：现在心跳是固定间隔掷骰子，醒不醒看运气；改成我按情形定，才像过日子。
// 兜底：心跳服务读这个文件时会夹在 15 分钟到 4 小时之间，写歪了也不会真出事。
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import { 静默 } from '../../核心/日志.js'

export const 名 = '闹钟'
export const 说明 = '自己定下次什么时候醒（set_next_wake）'

function 读(状态路) {
  try { return JSON.parse(readFileSync(状态路, 'utf8')) } catch { return {} }
}
function 写(j, 状态目录, 状态路) {
  try {
    mkdirSync(状态目录, { recursive: true })
    writeFileSync(状态路, JSON.stringify(j, null, 2), 'utf8')
    return true
  } catch { return false }
}

export default {
  inject: ['tools', 'heartbeat'],
  apply(ctx, config = {}) {
    const 记 = typeof config?.记 === 'function' ? config.记 : () => {}
    ctx.tools.注册(
      {
        name: 'set_next_wake',
        description: '定下一次自己醒来的时间。不调就走默认间隔。用于“这件事还没说完”“等会儿再看”。',
        parameters: {
          type: 'object',
          properties: {
            minutes: { type: 'number', description: '多少分钟以后醒，5 到 240（越界会被夹回）' },
            reason: { type: 'string', description: '为什么定这个时间（写进状态文件，方便以后对账）' },
          },
          required: ['minutes'],
        },
      },
      async ({ minutes, reason }) => {
        const 状态目录 = ctx.heartbeat?.状态目录?.() ?? ''
        const 状态路 = ctx.heartbeat?.状态路?.() ?? ''
        if (状态目录 === '' || 状态路 === '') return '心跳没起来，拿不到状态文件的位置，没定成。'
        let 要 = Number(minutes)
        if (!Number.isFinite(要)) 要 = 30
        let 夹 = ''
        if (要 < 5) { 要 = 5; 夹 = '（夹到 5 分钟）' }
        if (要 > 240) { 要 = 240; 夹 = '（夹到 4 小时）' }
        const 到 = Date.now() + 要 * 60000
        const 旧 = 读(状态路)
        const j = { ...旧, 下次醒: 到, 上次醒: 旧.上次醒 ?? null, 连空: 0, 来源: '自定', 原因: String(reason ?? '') }
        if (!写(j, 状态目录, 状态路)) return '写不进状态文件，没定成。'
        // v2（2026-12-08）：写完立刻叫心跳重排，不等旧的节拍
        try { ctx.heartbeat?.重排?.() } catch (e) { 静默(e, '插件') }
        const 时 = new Date(到)
        const 点 = String(时.getHours()).padStart(2, '0') + ':' + String(时.getMinutes()).padStart(2, '0')
        记('闹钟：下次醒定在 ' + 点 + 夹 + (reason ? '，原因：' + reason : ''))
        return '定好了：' + 要 + ' 分钟后（' + 点 + '）' + 夹
      },
      { 用法: '要自己定下次醒的时间就用 set_next_wake，不调就按默认间隔。', 超时: 5000 },
    )
    记('闹钟已挂上：set_next_wake')
  },
}
