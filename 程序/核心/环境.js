// 环境（2026-12-22）
//
// 为什么要有这个文件：建根以前把这些状态写进四个文件里的模块级单例，
// 一个进程里只有一份。主脑一个根没问题，但要接子智能体（任务型/角色型），
// 两个根并发就会互相覆盖——A 根把允许根指到 B 根的地盘，越界判断全乱。
//
// 现在每个根造一份「环境」挂到 ctx.环境，工具执行时从上下文拿环境，各读各的。
// 纯状态，不 import 兄弟核心模块——方法（安全检查、干活、做守门…）留在原文件，
// 各自认「环境」参数；不传就落回 默认环境（脚本、测试、单根照旧）。
//
// 为什么不把方法也收进来：干活在 工作台.js、做守门在 守门.js、安全检查在 工具.js，
// 收进来会跟它们互相 import 成环。状态归状态，方法归方法，谁管的方法谁自己认环境。

import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const 本目录 = dirname(fileURLToPath(import.meta.url))

export class 环境 {
  constructor() {
    // 工具.js 的 5 个
    this.允许根 = null
    this.自留地根 = ''
    this.人格根 = ''
    this.基础根们 = []
    this.家 = join(本目录, '..', '..', '家', '记忆', '茅房')
    // 工作台.js 的 6 个
    this.地盘根 = process.env.搬家地盘 || join(本目录, '..', '..', '工作篮')
    this.额外根们 = []
    this.沙箱禁写们 = []
    this.命令行程序 = 'pwsh'
    this.沙箱 = { 开: false, 执行器: '', 模式: 'workspace-write', 额外根: [] }
    this.审计路 = ''
    this.问审批 = null
    // 可写根.js 的 1 个
    this.可写根们 = []
    // 守门.js 的 1 个
    this.放行簿 = new Map()
  }
}

/** 默认环境：给不建根的脚本、影子测试、单根用。正式跑各根走自己的 ctx.环境。 */
export const 默认环境 = new 环境()
