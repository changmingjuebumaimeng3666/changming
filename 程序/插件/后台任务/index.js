// 插件 · 后台任务（2026-12-04）
// 从内核搬出来：任务表落盘、起/读/停/列都在这儿；三个工具也由插件注册。
// 内核那边要用「起任务」时，通过设后台服务拿一个取用函数，不再 import。
import { 起, 读, 停, 列, 列数据, 设地盘, 等自检 } from './后台任务.js'

export const 名 = '后台任务'
export const 说明 = '跑长命令、按编号取结果（服务 + read_job / stop_job / list_jobs）'

export default {
  inject: ['tools'],

  apply(ctx, config = {}) {
    const Service = config?.Service
    const 记 = typeof config?.记 === 'function' ? config.记 : () => {}
    if (typeof Service !== 'function') {
      记('没有 Service 基类，后台任务插件不挂')
      return
    }

    // 地盘：从宿主配置读，读不到就用默认
    try {
      const 配 = config?.配置 ?? {}
      const 地盘 = String(配.地盘 ?? 配.工作篮 ?? '')
      if (地盘 !== '') {
        设地盘(地盘)
        记('后台任务地盘：' + 地盘)
      }
    } catch (e) {
      记('设地盘出错：' + (e?.message ?? e))
    }

    class 后台任务服务 extends Service {
      constructor(子根) {
        super(子根, '后台任务')
      }
      起(命令, 选项) { return 起(命令, 选项) }
      读(编号) { return 读(编号) }
      停(编号) { return 停(编号) }
      列() { return 列() }
      列数据() { return 列数据() }
      设地盘(路径) { return 设地盘(路径) }
      等自检(选项) { return 等自检(选项) }
    }
    ctx.plugin(后台任务服务)

    const 卸读 = ctx.tools.注册(
      {
        name: 'read_job',
        description: '读一个后台任务的状态和输出。参数 id 是编号。',
        parameters: {
          type: 'object',
          properties: { id: { type: 'string', description: '任务编号' } },
          required: ['id'],
        },
      },
      async ({ id }) => {
        const r = 读(String(id))
        if (r?.错误) return r.错误
        // 退出码（2026-12-31）单独摆出来：状态字符串里那层「出错（码 N）」是给人看的，
        // 模型要判断「这条命令正常结束没有」得有一个数可读。
        const 码 = r.退出码 === null || r.退出码 === undefined ? '还在跑或没有退出码' : String(r.退出码)
        const 头 = `状态：${r.状态}　退出码：${码}　编号：${r.编号 ?? id}`
        return 头 + '\n\n' + String(r.输出 ?? '')
      },
      { 用法: '取后台结果用 read_job，别用 echo 去等。', 超时: 15000 }
    )

    const 卸停 = ctx.tools.注册(
      {
        name: 'stop_job',
        description: '停掉一个后台任务。',
        parameters: {
          type: 'object',
          properties: { id: { type: 'string', description: '任务编号' } },
          required: ['id'],
        },
      },
      async ({ id }) => {
        const r = 停(String(id))
        return r?.错误 ? r.错误 : '停了：' + String(id)
      },
      { 用法: '要停一条还在跑的后台任务，用 stop_job。', 超时: 15000 }
    )

    const 卸列 = ctx.tools.注册(
      {
        name: 'list_jobs',
        description: '列出最近的后台任务。',
        parameters: { type: 'object', properties: {} },
      },
      async () => {
        const l = 列()
        return l.length === 0 ? '（没有后台任务）' : l.join('\n')
      },
      { 用法: '想知道有哪些后台任务在跑或跑完了，用 list_jobs。', 超时: 15000 }
    )

    ctx.effect(() => 卸读)
    ctx.effect(() => 卸停)
    ctx.effect(() => 卸列)
    记('后台任务 服务 + 三个工具已挂上')
  },
}
