// 过程的分组（2026-12-24）
//
// 一轮跑下来几十个单行卡铺满屏，看着就是一长串噪音。
// 收口的办法：把**连续同名**的工具卡合成一组，组头给一句人话概括
//（「读了 3 个文件」），点开才看里面每张卡。
// 为什么只归连续同名的：中间插了别的工具，那两段本来就是两件事，
// 硬并成一句「读了 5 个文件」会骗人。
//
// 纯函数，不做界面活，能直接进 node --test。
import { 参数摘要 } from './工具摘要.js'

/** 工具名 → 人话说法。表里没有的用工具名自己（见 组标题）。 */
const 人话 = {
  read_file: { 动: '读了', 量: '个文件' },
  write_file: { 动: '写了', 量: '个文件' },
  edit_file: { 动: '改了', 量: '处' },
  list_dir: { 动: '列了', 量: '个目录' },
  find_files: { 动: '找了', 量: '个文件' },
  search_text: { 动: '搜了', 量: '处' },
  run_command: { 动: '跑了', 量: '条命令' },
  run_background: { 动: '后台起了', 量: '条命令' },
  run_sandbox: { 动: '在沙箱里跑了', 量: '次' },
  web_search: { 动: '搜了', 量: '次网' },
  read_web: { 动: '读了', 量: '个网页' },
  read_document: { 动: '读了', 量: '份文档' },
  read_audio: { 动: '听了', 量: '段音频' },
  read_skill: { 动: '翻了', 量: '本技能' },
  list_skills: { 动: '列了', 量: '本技能' },
  write_skill: { 动: '写了', 量: '本技能' },
  recall_memory: { 动: '翻了', 量: '条记忆' },
  note_judgment: { 动: '记了', 量: '条判断' },
  review_judgment: { 动: '过了', 量: '条判断' },
  read_job: { 动: '取了', 量: '个后台结果' },
  list_jobs: { 动: '列了', 量: '条后台任务' },
  stop_job: { 动: '停了', 量: '条后台任务' },
  spawn_task: { 动: '派了', 量: '件活' },
  delegate_to_agent: { 动: '派了', 量: '件活' },
  make_agent: { 动: '建了', 量: '个角色' },
  list_agents: { 动: '列了', 量: '个角色' },
  make_project: { 动: '建了', 量: '个项目' },
  list_projects: { 动: '列了', 量: '个项目' },
  read_project: { 动: '读了', 量: '个项目' },
  update_project: { 动: '改了', 量: '个项目' },
  compact_now: { 动: '压了', 量: '段' },
  distill_now: { 动: '蒸了', 量: '遍' },
  ask_user: { 动: '问了', 量: '句' },
  present: { 动: '递了', 量: '份' },
  speak: { 动: '念了', 量: '句' },
  watch_video: { 动: '看了', 量: '个视频' },
}

/** 这个工具有没有人话说法。 */
export function 工具说法(名) {
  const 说 = 人话[String(名 ?? '')]
  return 说 === undefined ? null : 说
}

/**
 * 组头标题：表里有说法就用说法（「读了 3 个文件」），
 * 没有就用工具名自己（「xyz ×3」）——不编一个不像的动词。
 */
export function 组标题(名, 数) {
  const 说 = 工具说法(名)
  const n = Math.max(1, Number(数) || 1)
  if (说 === null) return n > 1 ? `${名} ×${n}` : String(名 ?? '')
  return `${说.动} ${n} ${说.量}`
}

/** 组头副题：前两个工具的参数摘要。 */
export function 组副题(工具们) {
  const 摘要们 = (Array.isArray(工具们) ? 工具们 : [])
    .map((p) => 参数摘要(p?.参))
    .filter((x) => x !== '')
  if (摘要们.length === 0) return ''
  const 头 = 摘要们.slice(0, 2).join('、')
  return 头.length > 46 ? 头.slice(0, 46) + '…' : 头
}

/** 一组的状态：有人在跑就算跑着，有人失败就算失败，不然完成。 */
export function 组状态(工具们) {
  const 们 = Array.isArray(工具们) ? 工具们 : []
  if (们.some((p) => p?.态 === '跑着')) return '跑着'
  if (们.some((p) => p?.失败 === true)) return '失败'
  return '完成'
}

/**
 * 过程块 → 组。
 * 连续的同名工具合成一组；思考块各自一组（它本来就是一行一行的东西，收了就没信息了）。
 * @param {Array<object>} 过程们 parts（think / tool）
 * @returns {Array<object>} 组们 [{ 类型, 块们, 名, 标题, 副题, 态, 数 }]
 */
export function 算分组(过程们) {
  const 们 = Array.isArray(过程们) ? 过程们 : []
  const 组们 = []
  for (const p of 们) {
    if (p?.type !== 'tool') {
      组们.push({ 类型: '思考', 块们: [p], 名: '', 标题: '', 副题: '', 态: '完成', 数: 1 })
      continue
    }
    const 名 = String(p.名 ?? '')
    const 上一 = 组们[组们.length - 1]
    if (上一 !== undefined && 上一.类型 === '工具' && 上一.名 === 名) {
      上一.块们.push(p)
      上一.数 += 1
      上一.标题 = 组标题(名, 上一.数)
      上一.副题 = 组副题(上一.块们)
      上一.态 = 组状态(上一.块们)
      continue
    }
    组们.push({
      类型: '工具',
      块们: [p],
      名,
      标题: 组标题(名, 1),
      副题: 组副题([p]),
      态: 组状态([p]),
      数: 1,
    })
  }
  return 组们
}