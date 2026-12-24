// 边界体检（2026-12-24）
// 干什么：盯住架构全景第 11 节那四条安全边界，每次改动后跑一遍，看它们是「修好了」还是「又漏了」。
// 跑法：node 程序/测试/边界体检.mjs
// 回归钉版另有一份：程序/测试/安全边界修复.test.mjs（进 npm test）。
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { 建根 } from '../../小宿主/应用.js'
import { 环境 } from '../核心/环境.js'
import { 设允许根, 安全检查 } from '../核心/工具.js'
import { 做守门 } from '../核心/守门.js'
import { 结果 } from '../核心/审批.js'
import { 取蜂群管理器, 重置蜂群管理器 } from '../../小宿主/宿主/子智能体.js'
import { 取角色管理器, 重置角色管理器 } from '../../小宿主/宿主/角色.js'
import 蜂群插件 from '../插件/蜂群/index.js'
import 角色插件 from '../插件/角色/index.js'

const 睡 = (ms) => new Promise((r) => setTimeout(r, ms))
const 报告 = []
function 记(编号, 标题, 好了, 说明, 证据) {
  报告.push({ 编号, 标题, 好了, 说明, 证据 })
}

// ---------- 一号：角色允许根要真收窄 ----------
async function 测一() {
  const 主环 = new 环境()
  设允许根('E:/长命', 主环)
  // 照 server.js 建角色根现在的样子来：角色有自己的环境，允许根取交集
  const 角色只许 = ['E:/长命/工作篮/只许这里']
  const 角色环 = 主环.派生({ 允许根: 角色只许[0], 允许根们: 角色只许 })
  const ctx = await 建根({ 服务们: ['tools'], 允许根: 角色只许, 环境: 角色环, id: '体检-角色' })
  let 越界 = ''
  try {
    安全检查('E:/长命/家/记忆/x.md', ctx.环境)
    越界 = '放行了（没拦）'
  } catch (e) {
    越界 = '拦了：' + String(e?.message ?? e)
  }
  let 主脑 = ''
  try {
    安全检查('E:/长命/家/记忆/x.md', 主环)
    主脑 = '放行（主脑还是全域）'
  } catch (e) {
    主脑 = '拦了（不对）：' + String(e?.message ?? e)
  }
  const 好了 = 越界.includes('拦了') && 主脑.includes('放行')
  记('1', '角色允许根真收窄', 好了,
    好了 ? '修好了：角色只能动自己那几个目录，主脑不受影响' : '又漏了：角色的收窄没生效',
    {
      '角色卡写的允许根': 角色只许,
      '角色根实际允许根': ctx.环境.允许根们,
      '角色去动主脑范围内别处': 越界,
      '主脑去动同一处': 主脑,
    })
}

// ---------- 二号：守门自己查放行簿 ----------
async function 测二() {
  const 环 = new 环境()
  设允许根('E:/长命', 环)
  let 问了 = 0
  const 守 = 做守门({
    地盘: 'E:/长命/工作篮',
    允许根: 'E:/长命',
    审批: { 问: async () => { 问了 += 1; return 结果.允许一次 } },
    环境: 环,
  })
  await 守('write_file', { path: 'C:/x.txt' })
  const 第一次 = 问了
  await 守('write_file', { path: 'C:/x.txt' })
  const 第二次 = 问了
  const 好了 = 第二次 === 第一次
  记('2', '守门查放行簿（同一路径不重复弹卡）', 好了,
    好了 ? '修好了：批过一次，60 秒内不再问第二遍' : '又漏了：同一路径还要再点一次头',
    {
      '第一次写问了几次': 第一次,
      '同一路径再写问了几次': 第二次,
      '放行簿里记了几条': 环.放行簿.size,
    })
}

// ---------- 三号：派活有锁 ----------
async function 测三() {
  const 临时 = mkdtempSync(join(tmpdir(), '长命-体检3-'))
  try {
    重置角色管理器()
    const 管理器 = 取角色管理器()
    let 建根几次 = 0
    管理器.设家当({
      角色根: join(临时, '角色型'),
      archiveRoot: 临时,
      建角色根: async () => {
        建根几次 += 1
        await 睡(120)
        return { 假根: true }
      },
      装插件: async () => {},
      造模型调用: () => ({ 调模型稳: async () => ({ content: '干完了' }), 判模型: async () => '无' }),
      读配置: () => ({}),
      总用量: {},
      选项: {},
    })
    await 管理器.建角色({ 名: '前端' })
    const 头一个 = 管理器.派角色({ 名: '前端', 任务: '活儿甲' })
    await 睡(40)
    const 第二个 = await 管理器.派角色({ 名: '前端', 任务: '活儿乙' })
    await 头一个.catch(() => { /* 桩根没有真会话，失败是应该的 */ })
    const 拒了 = String(第二个).includes('正在干活')
    const 好了 = 拒了 && 建根几次 === 1
    记('3', '派活有锁（一个角色同时只干一件活）', 好了,
      好了 ? '修好了：第二个派活被拒，只建了一个根' : '又漏了：两个派活挤在一起',
      {
        '第二个派活的回话': String(第二个),
        '建角色根被调了几次': 建根几次,
      })
  } finally {
    rmSync(临时, { recursive: true, force: true })
    重置角色管理器()
  }
}

// ---------- 四号：跨域断掉 ----------
async function 测四() {
  重置蜂群管理器()
  重置角色管理器()
  const 蜂群 = 取蜂群管理器()
  const 角色 = 取角色管理器()

  async function 造根(子根) {
    const ctx = await 建根({ 服务们: ['tools'], 子根: 子根 === true, id: '体检-嵌套' })
    await ctx.plugin(蜂群插件, {})
    await ctx.plugin(角色插件, {})
    return ctx
  }
  let 子根工具 = []
  蜂群.设家当({
    建子根: async () => {
      const ctx = await 造根(true)
      子根工具 = ctx.tools.名字表()
      return ctx
    },
    装插件: async () => {},
    造模型调用: () => ({ 调模型稳: async () => ({ content: '干完了' }), 判模型: async () => '无' }),
    读配置: () => ({}),
    总用量: {},
    选项: {},
    archiveRoot: tmpdir(),
  })
  try {
    await 蜂群.派工({ task: '查个日志' })
  } catch (e) {
    // 桩环境没有真会话，干不完是应该的；我们要看的是子根拿到了哪些工具
  }
  let 角色根工具 = []
  角色.设家当({
    角色根: join(tmpdir(), '长命-体检4-角色型'),
    archiveRoot: tmpdir(),
    建角色根: async () => {
      const ctx = await 造根(true)
      角色根工具 = ctx.tools.名字表()
      return ctx
    },
    装插件: async () => {},
    造模型调用: () => ({ 调模型稳: async () => ({ content: '干完了' }), 判模型: async () => '无' }),
    读配置: () => ({}),
    总用量: {},
    选项: {},
  })
  await 角色.建角色({ 名: '前端' })
  try {
    await 角色.派角色({ 名: '前端', 任务: '干活' })
  } catch (e) {
    // 同上
  }
  const 角色工具 = ['make_agent', 'list_agents', 'delegate_to_agent', 'delete_agent', 'freeze_agent', 'revive_agent', 'authorize_agent']
  const 子根有角色 = 角色工具.filter((t) => 子根工具.includes(t))
  const 角色根有蜂群 = 子根工具.includes('spawn_task') || 角色根工具.includes('spawn_task')
  const 好了 = 子根有角色.length === 0 && 角色根有蜂群 === false
  记('4', '跨域断掉（子根拿不到另一域的工具）', 好了,
    好了 ? '修好了：临时工拿不到角色工具，角色根也拿不到 spawn_task' : '又漏了：子根拿到了别的域的工具',
    {
      '蜂群子根（临时工）拿到的工具': 子根工具,
      '其中是角色专属工具的': 子根有角色,
      '角色根（长期下属）拿到的工具': 角色根工具,
    })
  重置蜂群管理器()
  重置角色管理器()
}

// ---------- 跑 ----------
await 测一()
await 测二()
await 测三()
await 测四()

console.log('')
console.log('======== 边界体检（现在什么样） ========')
let 全好 = true
for (const r of 报告) {
  if (!r.好了) 全好 = false
  console.log('')
  console.log('【' + r.编号 + '】' + r.标题 + ' —— ' + (r.好了 ? '✅ ' + r.说明 : '❌ ' + r.说明))
  for (const [k, v] of Object.entries(r.证据)) {
    console.log('    · ' + k + '：' + (typeof v === 'object' ? JSON.stringify(v) : String(v)))
  }
}
console.log('')
console.log(全好 ? '==== 四条边界都还立着 ====' : '==== 有洞又漏了，去修 ====')
process.exit(全好 ? 0 : 1)
