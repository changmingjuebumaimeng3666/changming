// 边界实测（2026-12-24）
// 干什么：把 docs/架构全景.md 第 11 节前四条「⚠️ 推测（未验证）」逐条真跑一遍，
// 出「真洞 / 纸老虎」判定 + 证据。只测不改——定性排在本轮，修复排在后面。
// 跑法：node 程序/测试/边界实测.mjs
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
function 记(编号, 标题, 判定, 证据) {
  报告.push({ 编号, 标题, 判定, 证据 })
}

// ---------- 一号：角色允许根只落盘没收窄 ----------
async function 测一() {
  const 主环 = new 环境()
  设允许根('E:/长命', 主环)                 // 主脑的允许根
  const 角色只许 = ['E:/长命/工作篮/只许这里']  // 角色卡上写的收窄
  // 照 server.js 建角色根的原样来：环境继承主脑、允许根传数组
  const ctx = await 建根({ 服务们: ['tools'], 允许根: 角色只许, 环境: 主环, id: 'probe-role' })
  const 同环 = ctx.环境 === 主环
  const 现允许根 = ctx.环境.允许根
  // 角色只许动「只许这里」，但拿「家/记忆/x.md」去试
  let 试 = ''
  try {
    安全检查('E:/长命/家/记忆/x.md', ctx.环境)
    试 = '放行（没拦）'
  } catch (e) {
    试 = '拦了：' + String(e?.message ?? e)
  }
  const 判定 = (现允许根 === 'E:\\长命' && 试.includes('放行'))
    ? '真洞：收窄完全没生效，角色继承主脑全部允许根'
    : '要再看：数组没落，但越界被拦了'
  记('1', '角色允许根只落盘没收窄', 判定, {
    角色卡写的允许根: 角色只许,
    角色根实际允许根: 现允许根,
    与主脑共用同一个环境对象: 同环,
    角色去动主脑范围内别处: 试,
  })
  return ctx
}

// ---------- 二号：放行簿守门自己不查 ----------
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
  const 第一次问 = 问了
  await 守('write_file', { path: 'C:/x.txt' })
  const 第二次问 = 问了
  // 工具层（安全检查）自己查放行簿——它放不放？
  let 工具层 = ''
  try {
    安全检查('C:/x.txt', 环)
    工具层 = '放行（放行簿认了）'
  } catch (e) {
    工具层 = '拦了：' + String(e?.message ?? e)
  }
  记('2', '放行簿守门自己不查', 第二次问 > 第一次问 ? '真问题（但不是洞，是重复弹卡）' : '纸老虎：没重复问',
    {
      第一次写问了几次: 第一次问,
      同一路径再写一次问了几次: 第二次问,
      放行簿里记了几条: 环.放行簿.size,
      '工具层（安全检查）自己查放行簿': 工具层,
      结论: 第二次问 > 第一次问 ? '批过一次，工具层已经放行，守门却又问了一遍 → 同一路径 60 秒内要点头两次' : '守门认放行簿',
    })
}

// ---------- 三号：派角色没有锁 ----------
async function 测三() {
  const 临时 = mkdtempSync(join(tmpdir(), '长命-边界3-'))
  try {
    重置角色管理器()
    const 管理器 = 取角色管理器()
    let 建根几次 = 0
    let 装插件几次 = 0
    管理器.设家当({
      角色根: join(临时, '角色型'),
      archiveRoot: 临时,
      建角色根: async () => {
        建根几次 += 1
        await 睡(60)                       // 把并发窗口拉开
        return { 假根: 建根几次 }
      },
      装插件: async () => { 装插件几次 += 1 },
      造模型调用: () => ({
        调模型稳: async () => ({ content: '干完了' }),
        判模型: async () => '无',
      }),
      读配置: () => ({}),
      总用量: {},
      选项: {},
    })
    await 管理器.建角色({ 名: '前端' })
    const 结果们 = await Promise.allSettled([
      管理器.派角色({ 名: '前端', 任务: '活儿甲' }),
      管理器.派角色({ 名: '前端', 任务: '活儿乙' }),
    ])
    const 失败 = 结果们.filter((r) => r.status === 'rejected').length
    记('3', '派角色没有锁', 建根几次 > 1 ? '真洞：并发派活各自建根，互相污染' : '纸老虎：只建了一个根',
      {
        并发派了两件活: 2,
        '建角色根被调了几次': 建根几次,
        '装插件被调了几次': 装插件几次,
        '内存里只留最后一个根（另一个成了孤儿，没人管）': 建根次数说明(建根几次),
        两件活的结果: '失败 ' + 失败 + ' 件（桩根没有真会话，活干不完，但建根已经发生了）',
      })
  } finally {
    rmSync(临时, { recursive: true, force: true })
    重置角色管理器()
  }
}
function 建根次数说明(次数) {
  return 次数 > 1 ? '建了 ' + 次数 + ' 个根，只有一个被记住，另一个永远没人释放' : '只建了 ' + 次数 + ' 个根'
}

// ---------- 四号：跨域嵌套可达 ----------
async function 测四() {
  重置蜂群管理器()
  重置角色管理器()
  const 蜂群 = 取蜂群管理器()
  const 角色 = 取角色管理器()

  // 真插插件：造一个根，把蜂群+角色两个插件都装上，看模型能拿到哪些工具
  async function 造根() {
    const ctx = await 建根({ 服务们: ['tools'], id: 'probe-nest' })
    await ctx.plugin(蜂群插件, {})
    await ctx.plugin(角色插件, {})
    return ctx
  }
  let 子根工具 = []
  蜂群.设家当({
    建子根: async () => {
      const ctx = await 造根()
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
  const 蜂群工具 = ['spawn_task']
  const 角色工具 = ['make_agent', 'list_agents', 'delegate_to_agent', 'delete_agent', 'freeze_agent', 'revive_agent', 'authorize_agent']

  let 角色根工具 = []
  角色.设家当({
    角色根: join(tmpdir(), '长命-边界4-角色型'),
    archiveRoot: tmpdir(),
    建角色根: async () => {
      const ctx = await 造根()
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
    // 同上：桩环境干不完活，看工具表就够
  }

  const 子根有角色 = 角色工具.filter((t) => 子根工具.includes(t))
  const 角色根有蜂群 = 蜂群工具.filter((t) => 角色根工具.includes(t))
  const 判定 = (子根有角色.length > 0 || 角色根有蜂群.length > 0)
    ? '真洞：临时工拿到了角色的增删改授权工具'
    : '纸老虎：跨域没串'
  记('4', '跨域嵌套可达', 判定, {
    '蜂群子根（临时工）拿到的工具': 子根工具,
    '其中是角色专属工具的': 子根有角色,
    '角色根（长期下属）拿到的工具': 角色根工具,
    '其中是蜂群专属工具的': 角色根有蜂群,
    说明: '两个管理器各数各的深度，互不知道对方在派活——隔离闸只看自己那本账',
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
console.log('======== 边界实测结果 ========')
for (const r of 报告) {
  console.log('')
  console.log('【' + r.编号 + '】' + r.标题)
  console.log('  判定：' + r.判定)
  for (const [k, v] of Object.entries(r.证据)) {
    console.log('    · ' + k + '：' + (typeof v === 'object' ? JSON.stringify(v) : String(v)))
  }
}
console.log('')
console.log('==== 实测结束 ====')
process.exit(0)
