// 检查点的界面闭环（2026-12-27）：
//   对话顶部胶囊/消息小签 → 锚定浮层里看最近点、按需读明细、点外/Esc 关、手动留点、进全部记录；
//   检查点页列点、展开明细 → 预览后确认退回 → 最新出现退前保护点；
//   主脑工具发来的确认请求在对话页/别的页都会弹壳根确认框，同意后 /decide。
import { JSDOM } from 'jsdom'
import { readFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { 查, 收尾, 查新鲜 } from './验公共.mjs'
import { 静默 } from '../../程序/核心/日志.js'

const 这里 = dirname(fileURLToPath(import.meta.url))
const html = readFileSync(join(这里, '..', 'public', 'index.html'), 'utf8')
const 产物 = join(这里, '..', 'public', 'bundle.js')
const 家 = new JSDOM(html, { runScripts: 'outside-only', pretendToBeVisual: true, url: 'http://127.0.0.1:8123/' })
const 窗 = 家.window
窗.requestAnimationFrame = (f) => setTimeout(f, 0)
窗.TextDecoder = TextDecoder
窗.confirm = () => true

const 首自动点 = {
  id: 'cp-auto-1', kind: 'auto', title: '第 3 轮 · 自动', anchorSeq: 3, createdAt: Date.now() - 60000,
  fileCount: 1, totalBytes: 12, trigger: 'write_file', complete: true,
}
let 点们 = [
  首自动点,
  {
    id: 'cp-manual-2', kind: 'manual', title: '改稿前留档', anchorSeq: 3, createdAt: Date.now() - 300000,
    fileCount: 2, totalBytes: 118, trigger: 'manual', complete: true,
  },
  {
    id: 'cp-old-3', kind: 'auto', title: '第 1 轮 · 自动', anchorSeq: 1, createdAt: Date.now() - 86400000,
    fileCount: 1, totalBytes: 7, trigger: 'write_file', complete: true,
  },
  // 昨天的会话留下的点（会话号按天生成）：顶部浮层和全部记录页要看得见，消息小签不能混进来。
  {
    id: 'cp-other-4', kind: 'auto', title: '昨天的会话留的点', anchorSeq: 3, createdAt: Date.now() - 172800000,
    fileCount: 1, totalBytes: 9, trigger: 'write_file', complete: true, session: 'kernel-2026-12-30',
  },
]
const 调用们 = []
let 预览次 = 0
let 退回次 = 0
let 下次半成 = false
let 退体 = null
let 决体 = null
let 打点体 = null
let 白名单体 = null
const 关键清单 = ['家/记忆/人格/*.md', '家/自留地/*.md']
function 试算表(们) {
  return 们.map((p) => ({ 图样: p, 命中数: p.includes('人格') ? 6 : 0, 样例: [], 解到: 'E:\\长命\\' + p, 有解: true }))
}
const 盘里 = []
窗.alert = (话) => 盘里.push('alert:' + 话)

function 流回(事件们) {
  const 文 = 事件们.map((o) => 'data: ' + JSON.stringify(o) + '\n\n').join('') + 'data: [DONE]\n\n'
  const 字节 = new TextEncoder().encode(文)
  let 发过 = false
  return { ok: true, body: { getReader() { return { async read() {
    if (发过) return { done: true, value: undefined }
    发过 = true
    return { done: false, value: 字节 }
  } } } } }
}

窗.fetch = async (u, o) => {
  const a = String(u)
  const 方 = String(o?.method ?? 'GET').toUpperCase()
  调用们.push(方 + ' ' + a)
  if (a.includes('/models')) return { ok: true, json: async () => ({ models: ['x'], default: 'x' }) }
  if (a.includes('/config')) return { ok: true, json: async () => ({ model: 'x' }) }
  if (a.includes('/history')) return {
    ok: true,
    json: async () => ({
      messages: [
        { id: 'h1', role: 'user', seq: 1, parts: [{ type: 'text', text: '先立个旧点' }] },
        { id: 'h2', role: 'user', seq: 3, parts: [{ type: 'text', text: '看看这个检查点' }] },
      ],
      压缩态: null,
    }),
  }
  if (a.includes('/sessions')) return { ok: true, json: async () => ({ 会话们: [], 当前号: '' }) }
  if (a.includes('/counts')) return { ok: true, json: async () => ({ 数: { 对话: 0, 记忆: 0, 人格: 0, 插件: 0, 内核: 0 } }) }
  if (a.includes('/ui-plugin')) return { ok: true, json: async () => [] }
  if (a.includes('/plugin-tier')) return { ok: true, json: async () => ({ 档位: '只读' }) }
  if (a.includes('/sandbox')) return { ok: true, json: async () => ({ 档数: { 开: false, 模式: 'read-only' } }) }
  if (a.includes('/checkpoints/list')) return {
    ok: true,
    json: async () => ({
      ok: true, enabled: true, total: 点们.length,
      bytes: 点们.reduce((和, p) => 和 + Number(p.totalBytes || 0), 0), points: 点们,
    }),
  }
  // 状态是全宿主家底，列表按当前会话筛；页面概览要跟列表口径一致，不能被别会话的点数带偏。
  if (a.includes('/checkpoints/status')) return { ok: true, json: async () => ({ ok: true, 开: true, 工作篮: 'E:\\长命\\工作篮', 库目录: 'E:\\长命\\工作篮\\.检查点', 点数: 99, 对象字节: 137, 点数明细: { auto: 99, manual: 0, safety: 99 }, 关键文件: 关键清单, 配置: { 单文件上限MB: 20, 总上限MB: 300, 保留份数: 60, 保留天数: 14, 确认等待秒: 120, 强制覆盖外部改动默认: false, 命令覆盖: true, 关键文件: 关键清单 } }) }
  // 关键文件清单（2026-12-31）：一条只试算，一条真改写。
  if (a.includes('/checkpoints/whitelist/check') && 方 === 'POST') {
    const 体 = JSON.parse(String(o?.body ?? '{}'))
    const 们 = Array.isArray(体.关键文件) ? 体.关键文件 : []
    return { ok: true, json: async () => ({ ok: true, 试算: 试算表(们) }) }
  }
  if (a.includes('/checkpoints/whitelist') && 方 === 'POST') {
    白名单体 = JSON.parse(String(o?.body ?? '{}'))
    const 们 = Array.isArray(白名单体.关键文件) ? 白名单体.关键文件 : []
    return { ok: true, json: async () => ({ ok: true, 清单: 们, 试算: 试算表(们), 跳过: [] }) }
  }
  if (a.includes('/checkpoints/item?')) return { ok: true, json: async () => ({ ok: true, point: { id: 首自动点.id, entries: [{ path: '工作篮/a.md', before: { present: true, size: 10 }, after: { present: true, size: 12 } }, { path: '工作篮/b.md', before: { present: true, size: 5 }, ops: 0 }], skipped: [] } }) }
  if (a.includes('/checkpoints/preview') && 方 === 'POST') {
    预览次 += 1
    const 体 = JSON.parse(String(o?.body ?? '{}'))
    const 该 = 点们.find((p) => p.id === 体.id) || 首自动点
    return { ok: true, json: async () => ({ ok: true, token: 'tok-ui', pointId: 该.id, kind: 该.kind, actions: [{ path: '工作篮/a.md', action: 'restore', before: { present: true, size: 10 }, after: { present: true, size: 12 } }], counts: { restore: 1, delete: 0, noop: 0 }, externalChanged: false }) }
  }
  if (a.includes('/checkpoints/restore') && 方 === 'POST') {
    退回次 += 1
    退体 = JSON.parse(String(o?.body ?? '{}'))
    // 2026-12-31：只退成一部分——HTTP 仍是 200，但顶层 ok:false，带 error 人话和 result 明细。
    // 界面必须红着把失败项逐条列出来，不能当成功，也不能被 调检查点 抛成一句「接口失败」丢掉明细。
    if (下次半成) {
      下次半成 = false
      return { ok: true, json: async () => ({
        ok: false,
        error: '退回未全部完成：恢复 0 个、删除 0 个、失败 1 个（a.md：EPERM: operation not permitted）',
        result: {
          ok: false, restored: 0, deleted: 0, unchanged: 0, safetyId: 'cp-safety-2', warnings: [],
          failures: [{ path: '工作篮/a.md', action: 'restore', error: 'EPERM: operation not permitted' }],
          message: '退回未全部完成：恢复 0 个、删除 0 个、失败 1 个（退前保护点 cp-safety-2）',
        },
      }) }
    }
    点们 = [{
      id: 'cp-safety-1', kind: 'safety', title: '退回前保护', anchorSeq: null, createdAt: Date.now(),
      fileCount: 1, totalBytes: 12, trigger: 'before_restore', complete: true,
    }, ...点们]
    return { ok: true, json: async () => ({ ok: true, result: { ok: true, restored: 1, deleted: 0, unchanged: 0, safetyId: 'cp-safety-1', message: '已退回 1 个文件，退前保护点已留下' } }) }
  }
  if (a.includes('/checkpoints/create') && 方 === 'POST') {
    打点体 = JSON.parse(String(o?.body ?? '{}'))
    return { ok: true, json: async () => ({ ok: true, id: 'cp-manual-1', fileCount: 1, skipped: [] }) }
  }
  if (a.includes('/checkpoints/decide') && 方 === 'POST') {
    决体 = JSON.parse(String(o?.body ?? '{}'))
    return { ok: true, json: async () => ({ ok: true }) }
  }
  if (a.includes('/chat')) {
    return 流回([
      { kind: 'text', delta: '要退回吗？' },
      { kind: 'checkpoint', 类型: '建档', pointId: 首自动点.id },
      { kind: 'checkpoint询问', 来源: 'tool', 令牌: 'tok-tool', 会话号: '', pointId: 首自动点.id, 点类: 'auto', actions: [{ path: '工作篮/a.md', action: 'restore' }], counts: { restore: 1, delete: 0, noop: 0 }, externalChanged: false, 等待秒: 120 },
    ])
  }
  return { ok: true, json: async () => ({}) }
}
for (const 段 of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) { try { 窗.eval(段[1]) } catch (e) { 静默(e, '验检查点') } }
窗.eval(readFileSync(产物, 'utf8'))
const 等 = (毫秒 = 120) => new Promise((r) => setTimeout(r, 毫秒))
await 等(800)

const 失败们 = []
查(失败们, 查新鲜(join(这里, 'src'), 产物).新鲜, '产物比源码新（改了源码要先打包）')
const 文档 = 窗.document
const 文 = () => 文档.body.textContent
const 击 = (el, type = 'click') => el?.dispatchEvent(new 窗.MouseEvent(type, { bubbles: true }))
const 浮层 = () => 文档.querySelector('.cppop')
const 行们 = () => [...文档.querySelectorAll('.cppop-item')]
const 签们 = () => [...文档.querySelectorAll('.cpmsg')]

// 1. 顶部收成胶囊；每条有检查点的用户话下面各有小签
const 胶囊 = () => 文档.querySelector('.cpcapsule')
查(失败们, !!胶囊() && 胶囊().textContent.includes('已开') && 胶囊().textContent.includes('4 个'), '对话顶部胶囊显示自动已开和全部会话点数（实际：' + (胶囊()?.textContent ?? '无') + '）')
查(失败们, !文档.querySelector('.cpbar'), '旧的整宽状态条已收起')
const 签文 = 签们().map((x) => x.textContent.trim())
查(失败们, 签们().length === 2 && 签文.includes('1 个文件') && 签文.includes('2 个点'), '只在有检查点的两条用户话下面各挂一个小签（实际：' + JSON.stringify(签文) + '）')

// 2. 顶部胶囊点开是锚定浮层，不跳页；行内展开才读明细
击(胶囊())
await 等(200)
查(失败们, !!浮层() && 浮层().getAttribute('role') === 'dialog' && 胶囊().getAttribute('aria-expanded') === 'true', '点胶囊弹出检查点浮层，触发按钮 aria-expanded 为真')
查(失败们, 浮层()?.textContent.includes('自动已开') && 浮层()?.textContent.includes('最近 4') && 行们().length === 4, '全局浮层显示最近 4 个点与自动开关状态')
查(失败们, 浮层()?.textContent.includes('昨天的会话留的点') && 浮层()?.textContent.includes('kernel-2026-12-30'), '别的会话（昨天）留下的点在顶部浮层里看得见，不因会话号按天变而消失')
查(失败们, !文档.querySelector('.cp-overview') && !!文档.querySelector('.stream'), '开浮层没有跳到管理页，对话仍在')
const 首行 = 行们()[0]
查(失败们, 首行?.textContent.includes('第 3 轮 · 自动') && !!首行?.querySelector('.cp-kind.auto'), '最新一行先列自动点并标类型')
查(失败们, !首行?.querySelector('.cppop-detail'), '未展开时没有提前渲染文件明细')
击(首行?.querySelector('.cppop-rowbtn'))
await 等(220)
查(失败们, 首行?.querySelector('.cppop-detail')?.textContent.includes('工作篮/a.md'), '点行才读并展开这个点的明细')
查(失败们, 首行?.querySelector('.cppop-detail')?.textContent.includes('10 B → 12 B') && 首行?.querySelector('.cppop-detail')?.textContent.includes('当时：5 B') && !首行?.querySelector('.cppop-detail')?.textContent.includes('5 B → 不存在'), '浮层明细同样区分写后状态与「当时」')
文档.dispatchEvent(new 窗.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))
await 等(150)
查(失败们, !浮层() && 文档.activeElement === 胶囊(), 'Esc 关闭浮层，焦点回到胶囊')

// 3. 消息小签只开这一轮的点；点外部关闭
const 三签 = 签们().find((x) => x.textContent.includes('2 个点'))
击(三签)
await 等(200)
查(失败们, !!浮层() && 行们().length === 2 && 浮层().textContent.includes('这一轮的 2 个检查点'), '消息小签只列这一轮的 2 个点')
查(失败们, 行们().every((x) => !x.textContent.includes('第 1 轮 · 自动')), '消息浮层不混入别的锚点下的点')
查(失败们, 行们().every((x) => !x.textContent.includes('昨天的会话留的点')), '消息浮层也不混入别的会话同锚点的点')
击(文档.body, 'mousedown')
await 等(150)
查(失败们, !浮层(), '点浮层外面关闭')

// 4. 消息浮层里手动留点：空路径拦住；挂到这条消息的 anchorSeq；成功后浮层还在
击(三签)
await 等(150)
击(浮层()?.querySelector('.cppop-addbtn'))
await 等(200)
const 打点 = 文档.querySelector('.cp-create')
查(失败们, !!打点, '浮层的「留个点」弹出打点框')
打点?.dispatchEvent(new 窗.Event('submit', { bubbles: true, cancelable: true }))
await 等(220)
查(失败们, 打点?.querySelector('.cp-error')?.textContent.includes('至少要写一个'), '路径留空时不发请求，并在框里说清楚')
查(失败们, 打点体 === null, '空路径没有 POST /create')
const 路框 = 文档.querySelector('#cp-create-paths')
const 名框 = 文档.querySelector('#cp-create-name')
const 设值 = Object.getOwnPropertyDescriptor(窗.HTMLTextAreaElement.prototype, 'value').set
const 设名 = Object.getOwnPropertyDescriptor(窗.HTMLInputElement.prototype, 'value').set
if (名框) { 设名.call(名框, '交稿前'); 名框.dispatchEvent(new 窗.Event('input', { bubbles: true })) }
if (路框) { 设值.call(路框, 'E:\\长命\\工作篮\\a.md'); 路框.dispatchEvent(new 窗.Event('input', { bubbles: true })) }
await 等(100)
打点?.dispatchEvent(new 窗.Event('submit', { bubbles: true, cancelable: true }))
await 等(350)
查(失败们, 打点体?.name === '交稿前' && 打点体?.paths?.[0] === 'E:\\长命\\工作篮\\a.md', '填写后 POST /create 带名字和路径（实际：' + JSON.stringify(打点体) + '）')
查(失败们, 打点体?.anchorSeq === 3 && 打点体?.session === '', '从消息浮层留的点带本条 anchorSeq 与当前会话号')
查(失败们, !文档.querySelector('.cp-create') && !!浮层(), '打点成功后只关打点框，原浮层仍在')
击(浮层()?.querySelector('.cppop-x'))
await 等(120)
查(失败们, !浮层(), '浮层右上角关闭按钮可用')

// 5. 浮层「全部记录」进管理页；列表/概要仍按当前会话口径
击(胶囊())
await 等(150)
击(浮层()?.querySelector('.cppop-all'))
await 等(350)
查(失败们, !浮层() && !!文档.querySelector('.cp-overview'), '浮层里的「全部记录」跳管理页并关掉浮层')
const 侧栏入口 = [...文档.querySelectorAll('.navitem')].find((x) => x.textContent.includes('检查点'))
查(失败们, !!侧栏入口 && 侧栏入口.className.includes('on'), '管理页仍是侧栏那个检查点入口')
查(失败们, 文().includes('自动检查点已开') && 文().includes('2 个文件') && 文().includes('改稿前留档'), '检查点页列出状态与文件数')
查(失败们, 文档.querySelector('.cp-overview')?.textContent.startsWith('4个检查点') && !文档.querySelector('.cp-overview')?.textContent.includes('99'), '页面概览跟列表同口径（不被状态里的另一个总数带偏）')
查(失败们, 文().includes('昨天的会话留的点') && 文().includes('全部会话的保留点'), '全部记录页列出别的会话的检查点，并说清这是全部会话')
击(文档.querySelector('.cp-row'))
await 等(250)
查(失败们, 文档.querySelector('.cp-detail')?.textContent.includes('工作篮/a.md'), '管理页点开一行能读检查点明细')
查(失败们, 文档.querySelector('.cp-detail')?.textContent.includes('10 B → 12 B') && 文档.querySelector('.cp-detail')?.textContent.includes('当时：5 B'), '管理页明细也显示前后大小与「当时」')

// 5b. 关键文件清单：页面上能改能试算——写错了当场看得见，不能默默不保护
const 白行 = () => [...文档.querySelectorAll('.cp-wl-row')]
await 等(250)
查(失败们, 白行().length === 2, '检查点页列出关键文件清单两条（实际：' + 白行().length + '）')
查(失败们, 文档.querySelector('.cp-wl')?.textContent.includes('认到 6 个') && 文档.querySelector('.cp-wl')?.textContent.includes('认到 0 个'), '每条图样都说了自己认到几个文件（实际：' + (文档.querySelector('.cp-wl')?.textContent ?? '无') + '）')
查(失败们, 调用们.some((x) => x.includes('/checkpoints/whitelist/check')), '清单算命中数走的是试算接口，不写配置')
const 白框 = 文档.querySelector('.cp-wl-in')
if (白框) { 设名.call(白框, '家/记忆/技能/*.md'); 白框.dispatchEvent(new 窗.Event('input', { bubbles: true })) }
await 等(120)
查(失败们, 文档.querySelector('.cp-wl')?.textContent.includes('没试算'), '改了图样之后命中数先标成「没试算」，不拿旧的数糊弄')
文档.querySelector('.cp-wl-save')?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await 等(300)
查(失败们, 白名单体?.关键文件?.[0] === '家/记忆/技能/*.md', '点保存才 POST /checkpoints/whitelist 带新清单（实际：' + JSON.stringify(白名单体) + '）')

// 6. 预览 → 确认框 → 确认才 restore；退回后退前保护点排最前
击(文档.querySelector('.cp-prevbtn'))
await 等(250)
const 框 = () => 文档.querySelector('.cp-dialog')
查(失败们, 预览次 === 1 && !!框() && 框().textContent.includes('确认退回检查点') && 框().textContent.includes('a.md'), '预览后弹出确认框，列出将恢复的文件')
查(失败们, 退回次 === 0, '预览完还没动文件（没调 restore）')
框()?.querySelector('.cp-btn.primary')?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await 等(350)
查(失败们, 退回次 === 1 && 退体?.token === 'tok-ui' && 退体?.forceExternal === false, '点确认才 POST /restore，带一次性令牌（实际：' + JSON.stringify(退体) + '）')
查(失败们, 文档.querySelector('.cp-result.ok')?.textContent.includes('已退回 1 个文件'), '结果框显示退回数量与退前保护点')
查(失败们, 文档.querySelector('.cp-result.ok')?.textContent.includes('cp-safety-1'), '结果框显示退前保护点 id')
查(失败们, 文档.querySelector('.cp-overview')?.textContent.startsWith('5个检查点') && 文档.querySelector('.cp-row')?.textContent.includes('退前保护') && 文档.querySelector('.cp-row')?.textContent.includes('退回前保护'), '退回后列表立即刷新，退前保护点排最前')
框()?.querySelector('.cp-btn.primary')?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await 等(150)
查(失败们, !框(), '结果出来后点关闭能收掉弹框')

// 6b. 只退成一部分：顶层 ok:false 也要把明细带回来——红框 + 逐条列失败项
下次半成 = true
击(文档.querySelector('.cp-prevbtn'))
await 等(250)
查(失败们, !!框() && 框().textContent.includes('确认退回检查点'), '部分失败场景：再点预览又弹出确认框')
框()?.querySelector('.cp-btn.primary')?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await 等(350)
const 半结 = 文档.querySelector('.cp-result.err')
查(失败们, !!半结, '退回没全成时结果框是红的（实际：' + (文档.querySelector('.cp-result')?.className ?? '无') + '）')
查(失败们, !!半结 && 半结.textContent.includes('未全部完成'), '红框里说清没全部完成')
查(失败们, !!半结 && 半结.textContent.includes('a.md') && 半结.textContent.includes('EPERM'), '红框逐条列出失败的文件和底层原因')
查(失败们, !文档.querySelector('.cp-result.ok'), '不能同时显示成绿色成功')
框()?.querySelector('.cp-btn.primary')?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await 等(150)
查(失败们, !框(), '部分失败的结果框也能关掉')

// 7. 回对话：最新浮层先给退前保护点；再验 SSE 工具询问的壳根确认框
const 对话入口 = [...文档.querySelectorAll('.navitem')].find((x) => x.textContent.includes('对话'))
击(对话入口)
await 等(350)
查(失败们, 胶囊()?.textContent.includes('5 个') && 胶囊()?.textContent.includes('刚刚'), '回到对话，胶囊已显示 5 个且最新是刚刚（实际：' + (胶囊()?.textContent ?? '无') + '）')
击(胶囊())
await 等(200)
查(失败们, 行们()[0]?.textContent.includes('退前保护') && 行们()[0]?.textContent.includes('退回前保护'), '浮层最新一条是退前保护点，可再退回')
击(浮层()?.querySelector('.cppop-x'))
await 等(120)
const 输框 = 文档.querySelector('textarea')
const 发钮 = 文档.querySelector('.sendbtn')
查(失败们, !!输框 && !!发钮, '对话输入框还在')
const 输值 = Object.getOwnPropertyDescriptor(窗.HTMLTextAreaElement.prototype, 'value').set
if (输框) { 输值.call(输框, '退到刚才那个点'); 输框.dispatchEvent(new 窗.Event('input', { bubbles: true })) }
await 等(80)
发钮?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await 等(600)
const 工具框 = 文档.querySelector('.cp-dialog')
查(失败们, !!工具框 && 工具框.textContent.includes('长命想退回检查点') && 工具框.textContent.includes('同意退回'), 'SSE 的 checkpoint询问 弹出壳根确认框（实际：' + (工具框?.textContent ?? '无') + '）')
工具框?.querySelector('.cp-btn.primary')?.dispatchEvent(new 窗.MouseEvent('click', { bubbles: true }))
await 等(300)
查(失败们, 决体?.token === 'tok-tool' && 决体?.agree === true, '同意后 POST /decide 带令牌（实际：' + JSON.stringify(决体) + '）')
查(失败们, !文档.querySelector('.cp-dialog'), '同意后退回确认框收掉')
查(失败们, !盘里.some((x) => x.startsWith('alert:')), '全程没有弹错误提示（实际：' + 盘里.join(' | ') + '）')

收尾(失败们)
