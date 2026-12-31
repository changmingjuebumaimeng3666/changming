// 宿主 · 路由 · 任务（2026-12-24）
//
// 后台任务面板的数据源。两个接口都是只读——面板只负责看。
// 为什么不给「停」：停任务要走主脑的工具（stop_job），这样每次改动都留得下账；
// 面板自己杀进程就成了另一条没有账的路。要停哪一个，跟长命说一声。
import { 取后台服务 } from '../../../程序/核心/工具.js'

export function 注册任务(表) {
  const 回 = (res, 数据, 码 = 200) => {
    res.writeHead(码, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify(数据))
  }

  // 任务列表：编号 / 命令 / 状态 / 跑了多久
  表.登记('/jobs', async (req, res) => {
    try {
      const 服务 = 取后台服务()
      if (!服务 || typeof 服务.列数据 !== 'function') {
        // 插件没挂上不是错误：面板照常出，只是空的，别让浮卡报错
        回(res, { ok: true, 任务们: [], 跑着: 0, 说明: '后台任务插件没挂上' })
        return
      }
      const 任务们 = 服务.列数据()
      回(res, { ok: true, 任务们, 跑着: 任务们.filter((x) => x?.跑着 === true).length })
    } catch (e) {
      回(res, { ok: false, 错误: String(e?.message ?? e) }, 500)
    }
  })

  // 一个任务的输出（面板点开看）
  表.登记('/job', async (req, res, url) => {
    const 编号 = String(url?.searchParams?.get('id') ?? '').trim()
    if (编号 === '') {
      回(res, { ok: false, 错误: '没给任务编号' })
      return
    }
    try {
      const 服务 = 取后台服务()
      if (!服务 || typeof 服务.读 !== 'function') {
        回(res, { ok: false, 错误: '后台任务插件没挂上' })
        return
      }
      const r = 服务.读(编号)
      if (r?.错误) {
        回(res, { ok: false, 错误: r.错误 })
        return
      }
      回(res, { ok: true, 编号: r.编号, 状态: r.状态, 退出码: r.退出码 ?? null, 跑了: r.跑了, 输出: r.输出 })
    } catch (e) {
      回(res, { ok: false, 错误: String(e?.message ?? e) }, 500)
    }
  })
}