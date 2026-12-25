// 换模型服务商的回归测试（2026-12-24）
// 钉住六笔债：配置层认接口清单、端点钥匙读配置、适配器可选（含 minimax）、
// 计价按模型、余额按接口、退避认 429。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { 造配置 } from '../核心/配置.js'
import { 读模型配置, 写模型配置, 换默认接口, 拉模型们 } from '../核心/模型配置.js'
import { 注册设置 } from '../../小宿主/宿主/路由/设置.js'
import { 造模型调用 } from '../核心/模型调用.js'
import { 查单价, 默认单价 } from '../核心/花费.js'
import { 造兼容适配器 } from '../插件/适配/兼容.js'
import { 预设们 } from '../插件/适配/index.js'
import { 取角色管理器, 重置角色管理器 } from '../../小宿主/宿主/角色.js'

/** 造一个配置现场：两个接口（deepseek / minimax），钥匙在 .env。 */
function 造场() {
  const 根 = mkdtempSync(join(tmpdir(), '长命-换模型-'))
  writeFileSync(join(根, '配置.json'), JSON.stringify({
    模型: 'deepseek-flash',
    思考: true,
    模型接口: {
      接口们: [
        { 名: 'deepseek', 地址: 'https://api.deepseek.com/v1', 模型: 'deepseek-flash', 钥匙环境变量: 'DEEPSEEK_API_KEY' },
        { 名: 'minimax', 地址: 'https://api.minimax.io/v1', 模型: 'MiniMax-M3.1-Flash', 适配器: 'minimax', 钥匙环境变量: 'MINIMAX_API_KEY' },
      ],
      默认: 'deepseek',
    },
  }, null, 2), 'utf8')
  writeFileSync(join(根, '.env'), 'DEEPSEEK_API_KEY=deepseek那把\nMINIMAX_API_KEY=minimax那把\n', 'utf8')
  return 根
}

test('配置层：readConfig 说清「这一把」——哪个接口、哪把钥匙、哪个地址、哪种适配器', () => {
  const 根 = 造场()
  const 复原 = 存环境()
  try {
    // 2026-12-25：宿主把真 .env 的 DEEPSEEK_API_KEY 灌进了 process.env，子进程会带下来；
    // readConfig 里环境变量优先（那是运行时真相）——要验「钥匙从 .env 的变量名取」，
    // 先把手上的这几个清干净，用完 复原() 还回去。
    delete process.env.DEEPSEEK_API_KEY
    delete process.env.DEEPSEEK_BASE_URL
    delete process.env.DEEPSEEK_MODEL
    const 器 = 造配置(根)
    器.readEnv()
    const 读 = 器.readConfig()
    assert.equal(读.接口, 'deepseek')
    assert.equal(读.地址, 'https://api.deepseek.com/v1')
    assert.equal(读.钥匙, 'deepseek那把', '钥匙从 .env 的变量名取')
    assert.equal(读.model, 'deepseek-flash')
    assert.equal(读.思考, true)
    assert.equal(读.适配器, '', '没写适配器就是空（默认那档）')
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('配置层：模型名不再被写死的白名单挡（换一家服务商写得进去）', () => {
  const 根 = 造场()
  try {
    const 器 = 造配置(根)
    器.readEnv()
    器.writeConfig({ model: 'MiniMax-M3.1-Flash' })
    const 读 = 器.readConfig()
    assert.equal(读.model, 'MiniMax-M3.1-Flash', '以前这名字会被丢回默认')
    assert.ok(器.看模型们().includes('MiniMax-M3.1-Flash'), '模型清单要列出它')
    assert.ok(器.看模型们().includes('deepseek-flash'), '两个接口的模型都在清单里')
  } finally {
    rmSync(根, { recursive: true, force: true })
  }
})

test('适配器：minimax 那一档——思考自适应、输出用 max_completion_tokens、思考要回传', () => {
  assert.ok(预设们.minimax, '预设表里要有 minimax')
  assert.equal(预设们.minimax.思考字段, 'reasoning_content', '思考字段跟 deepseek 同名，折叠和退化闸不用改')
  assert.equal(预设们.minimax.输出字段, 'max_completion_tokens')

  const 适配 = 造兼容适配器({ 名: 'minimax', ...预设们.minimax })
  const 体 = 适配.拼请求({ 模型: 'MiniMax-M3.1-Flash', 历史: [{ role: 'user', content: '在吗' }], 工具: [], 字数: 2000, 想思考: true })
  assert.equal(体.thinking.type, 'adaptive', 'MiniMax 只认 adaptive（发 enabled/disabled 会 400）')
  assert.equal(体.max_completion_tokens, 2000, '输出上限用 max_completion_tokens')
  assert.equal(体.max_tokens, undefined, '不要再发 max_tokens（它标了废弃）')

  // 关思考也不发 disabled（这家的新模型关不掉，发了直接报错）
  const 关体 = 适配.拼请求({ 模型: 'MiniMax-M3.1-Flash', 历史: [], 工具: [], 字数: 2000, 想思考: false })
  assert.equal(关体.thinking, undefined, '关不掉就别发开关')

  // 思考要原样带回下一轮，否则模型接不上自己的推理链
  assert.equal(适配.能力.回传思考, true)
  const 消息 = { role: 'assistant', content: '答' }
  适配.回传思考(消息, '想的过程')
  assert.equal(消息.reasoning_content, '想的过程')

  // 增量：思考在 reasoning_content，正文在 content
  const 增 = 适配.读增量({ reasoning_content: '想', content: '答', tool_calls: [] })
  assert.equal(增.思考, '想')
  assert.equal(增.正文, '答')
})

test('适配器：deepseek 那档不变（别把现在能跑的弄坏）', () => {
  const 适配 = 造兼容适配器({ 名: 'deepseek', 思考方式: 'deepseek', 思考字段: 'reasoning_content' })
  const 体 = 适配.拼请求({ 模型: 'deepseek-flash', 历史: [], 工具: [], 字数: 100, 想思考: true })
  assert.equal(体.thinking.type, 'enabled')
  assert.equal(体.max_tokens, 100)
  const 关体 = 适配.拼请求({ 模型: 'deepseek-flash', 历史: [], 工具: [], 字数: 100, 想思考: false })
  assert.equal(关体.thinking.type, 'disabled')
})

test('计价：按模型查单价（换家服务商，账要算得准）', () => {
  assert.equal(查单价('deepseek-flash').输出, 默认单价.输出)
  assert.equal(查单价('MiniMax-M3.1-Flash').输出, 4.3, 'M3.1-Flash 的输出比 deepseek-flash 贵一倍多')
  assert.equal(查单价('MiniMax-M4').输出, 22.0)
  assert.equal(查单价('不认识的家').输出, 默认单价.输出, '认不出来就用默认那档')
})

/** 路由桩：登记一张表，点某条路由。 */
function 桩表() {
  const 登记表 = []
  return {
    登记表,
    登记: (路, 处理) => 登记表.push([路, 处理]),
    找: (路) => (登记表.find(([p]) => p === 路) ?? [])[1] ?? null,
  }
}

function 桩响应() {
  const r = { 码: 0, 体: '', writeHead: (码) => { r.码 = 码 }, end: (b) => { r.体 = String(b ?? '') }, write: () => {} }
  return r
}

/** 把环境变量改过的复原（这几个是运行时真相，测试里动过要还回去）。 */
function 存环境() {
  const 键们 = ['DEEPSEEK_API_KEY', 'DEEPSEEK_BASE_URL', 'DEEPSEEK_MODEL']
  const 存 = {}
  for (const k of 键们) 存[k] = process.env[k]
  return () => { for (const k of 键们) { if (存[k] === undefined) delete process.env[k]; else process.env[k] = 存[k] } }
}

test('换默认接口：换过去，地址/钥匙/模型/适配器一起跟着走', () => {
  const 根 = 造场()
  const 复原 = 存环境()
  try {
    const 器 = 造配置(根)
    器.readEnv()
    const 换 = 换默认接口(根, 'minimax')
    assert.equal(换.ok, true, 换.说明)
    const 读 = 器.readConfig()
    assert.equal(读.接口, 'minimax', '当前接口换过去了')
    assert.equal(读.地址, 'https://api.minimax.io/v1', '地址跟着接口走')
    assert.equal(读.钥匙, 'minimax那把', '钥匙跟着接口走')
    assert.equal(读.model, 'MiniMax-M3.1-Flash', '模型跟着接口走')
    assert.equal(读.适配器, 'minimax', '适配器跟着接口走')
  } finally {
    复原()
    rmSync(根, { recursive: true, force: true })
  }
})

test('换默认接口：旧接口的钥匙不丢（挪到自己的槽位，换回来还能用）', () => {
  const 根 = 造场()
  const 复原 = 存环境()
  try {
    换默认接口(根, 'minimax')
    const 表 = 读模型配置(根)
    const 旧 = 表.接口们.find((x) => x.名 === 'deepseek')
    assert.equal(旧.钥匙, 'deepseek那把', '旧接口的钥匙还在')
    assert.notEqual(旧.钥匙环境变量, 'DEEPSEEK_API_KEY', '它把默认那个变量名腾出来了')
    // 换回来
    const 回 = 换默认接口(根, 'deepseek')
    assert.equal(回.ok, true, 回.说明)
    const 读 = 造配置(根).readConfig()
    assert.equal(读.接口, 'deepseek')
    assert.equal(读.钥匙, 'deepseek那把', '换回来还是原来那把钥匙')
  } finally {
    复原()
    rmSync(根, { recursive: true, force: true })
  }
})

test('模型清单：清单里有模型时，不再拿兜底的假名充数', () => {
  const 根 = 造场()
  const 复原 = 存环境()
  try {
    const 器 = 造配置(根)
    器.readEnv()
    const 们 = 器.看模型们()
    assert.deepEqual(们, ['deepseek-flash', 'MiniMax-M3.1-Flash'])
    assert.ok(!们.includes('deepseek-v4-pro'), '那个名字没配过，选了必然调不通')
  } finally {
    复原()
    rmSync(根, { recursive: true, force: true })
  }
})

test('/model/set：选了别家的模型，默认接口就跟着换过去', async () => {
  const 根 = 造场()
  const 复原 = 存环境()
  try {
    const 器 = 造配置(根)
    器.readEnv()
    const 表 = 桩表()
    注册设置(表, {
      readConfig: 器.readConfig,
      writeConfig: 器.writeConfig,
      readBody: async () => ({ 名: 'MiniMax-M3.1-Flash' }),
      ROOT: 根,
      读模型配置,
      写模型配置,
      取模型们: 器.看模型们,
      取默认模型: 器.看默认模型,
      设默认模型: 器.设默认模型,
      取根: () => ({}),
    })
    const 处理 = 表.找('/model/set')
    assert.ok(处理 !== null, '要有 /model/set')
    const 应 = 桩响应()
    await 处理({ method: 'POST' }, 应)
    const 体 = JSON.parse(应.体)
    assert.equal(体.ok, true, JSON.stringify(体))
    assert.equal(体.接口, 'minimax')
    const 读 = 器.readConfig()
    assert.equal(读.接口, 'minimax', '默认接口换过去了')
    assert.equal(读.地址, 'https://api.minimax.io/v1', '地址跟着走')
    assert.equal(读.钥匙, 'minimax那把', '钥匙跟着走')
    assert.equal(读.model, 'MiniMax-M3.1-Flash')
  } finally {
    复原()
    rmSync(根, { recursive: true, force: true })
  }
})

test('模型名单：问服务商要，不靠本机写死的表', async () => {
  const 原来 = globalThis.fetch
  let 次数 = 0
  globalThis.fetch = async () => {
    次数 += 1
    return { ok: true, status: 200, json: async () => ({ data: [{ id: 'model-a' }, { id: 'model-b' }] }) }
  }
  try {
    const 们 = await 拉模型们({ 名: 'fake', 地址: 'https://fake-list.example.com/v1', 钥匙: 'k' })
    assert.deepEqual(们, ['model-a', 'model-b'], '问服务商要来的名单')
    const 再 = await 拉模型们({ 名: 'fake', 地址: 'https://fake-list.example.com/v1', 钥匙: 'k' })
    assert.deepEqual(再, ['model-a', 'model-b'])
    assert.equal(次数, 1, '五分钟内不重复问服务商')
  } finally {
    globalThis.fetch = 原来
  }
})

test('模型名单：服务商问不到就少几个，不装样子', async () => {
  const 原来 = globalThis.fetch
  globalThis.fetch = async () => { throw new Error('连不上') }
  try {
    assert.deepEqual(await 拉模型们({ 名: 'down', 地址: 'https://down-list.example.com/v1' }), [])
  } finally {
    globalThis.fetch = 原来
  }
})

test('/models：把服务商真有的模型也列进下拉（带归属）', async () => {
  const 根 = 造场()
  const 复原 = 存环境()
  const 原来 = globalThis.fetch
  globalThis.fetch = async (地址) => {
    if (String(地址).includes('deepseek')) {
      return { ok: true, status: 200, json: async () => ({ data: [{ id: 'deepseek-flash' }, { id: 'deepseek-v4-pro' }] }) }
    }
    return { ok: true, status: 200, json: async () => ({ data: [{ id: 'MiniMax-M3.1-Flash' }] }) }
  }
  try {
    const 器 = 造配置(根)
    器.readEnv()
    const 表 = 桩表()
    注册设置(表, {
      readConfig: 器.readConfig,
      writeConfig: 器.writeConfig,
      readBody: async () => ({}),
      ROOT: 根,
      读模型配置,
      写模型配置,
      取模型们: 器.看模型们,
      取默认模型: 器.看默认模型,
      设默认模型: 器.设默认模型,
      取根: () => ({}),
    })
    const 处理 = 表.找('/models')
    const 应 = 桩响应()
    await 处理({ method: 'GET' }, 应)
    const 体 = JSON.parse(应.体)
    assert.ok(体.models.includes('deepseek-v4-pro'), '服务商真有的模型要出现在下拉里')
    assert.equal(体.归属['deepseek-v4-pro'], 'deepseek', '要说得清它走哪条接口')
    assert.equal(体.归属['MiniMax-M3.1-Flash'], 'minimax')
  } finally {
    globalThis.fetch = 原来
    复原()
    rmSync(根, { recursive: true, force: true })
  }
})

test('/model/set：选服务商才有的那个模型，接口对、模型名也保住', async () => {
  const 根 = 造场()
  const 复原 = 存环境()
  const 原来 = globalThis.fetch
  globalThis.fetch = async (地址) => {
    if (String(地址).includes('deepseek')) {
      return { ok: true, status: 200, json: async () => ({ data: [{ id: 'deepseek-flash' }, { id: 'deepseek-v4-pro' }] }) }
    }
    return { ok: true, status: 200, json: async () => ({ data: [{ id: 'MiniMax-M3.1-Flash' }] }) }
  }
  try {
    const 器 = 造配置(根)
    器.readEnv()
    const 表 = 桩表()
    注册设置(表, {
      readConfig: 器.readConfig,
      writeConfig: 器.writeConfig,
      readBody: async () => ({ 名: 'deepseek-v4-pro' }),
      ROOT: 根,
      读模型配置,
      写模型配置,
      取模型们: 器.看模型们,
      取默认模型: 器.看默认模型,
      设默认模型: 器.设默认模型,
      取根: () => ({}),
    })
    const 处理 = 表.找('/model/set')
    const 应 = 桩响应()
    await 处理({ method: 'POST' }, 应)
    const 体 = JSON.parse(应.体)
    assert.equal(体.ok, true, JSON.stringify(体))
    assert.equal(体.接口, 'deepseek')
    const 读 = 器.readConfig()
    assert.equal(读.model, 'deepseek-v4-pro', '用户选的是哪个模型，就用哪个（别偷偷换成接口的默认模型）')
    assert.equal(读.地址, 'https://api.deepseek.com/v1')
  } finally {
    globalThis.fetch = 原来
    复原()
    rmSync(根, { recursive: true, force: true })
  }
})

/** 造一个假的根：适配器 + 模型接口清单。 */
function 假根(接口们 = []) {
  const 适配 = 造兼容适配器({ 名: 'deepseek', 思考方式: 'deepseek', 思考字段: 'reasoning_content' })
  return {
    适配器: { 取: () => 适配 },
    models: { 读: () => ({ 接口们, 默认: 接口们[0]?.名 ?? '' }) },
  }
}

test('模型调用：4xx 不重试（请求本身不对，重试一百遍也没用）', async () => {
  let 次数 = 0
  const 原来 = globalThis.fetch
  globalThis.fetch = async () => {
    次数 += 1
    return { ok: false, status: 400, headers: { get: () => null }, text: async () => '参数不对' }
  }
  try {
    const { 调模型稳 } = 造模型调用({
      读配置: () => ({ model: 'x', 地址: 'http://127.0.0.1:1/v1', 钥匙: 'k', 思考: false }),
      取根: () => 假根(),
      用量: {},
    })
    await assert.rejects(() => 调模型稳([{ role: 'user', content: '在吗' }], null, 100, () => {}))
    assert.equal(次数, 1, '400 这种不该重试')
  } finally {
    globalThis.fetch = 原来
  }
})

test('模型调用：429 会退避重试（限流了要等，不是错）', async () => {
  let 次数 = 0
  const 原来 = globalThis.fetch
  globalThis.fetch = async () => {
    次数 += 1
    return { ok: false, status: 429, headers: { get: () => '1' }, text: async () => '太快了' }
  }
  try {
    const { 调模型稳 } = 造模型调用({
      读配置: () => ({ model: 'x', 地址: 'http://127.0.0.1:1/v1', 钥匙: 'k', 思考: false }),
      取根: () => 假根(),
      用量: {},
    })
    await assert.rejects(() => 调模型稳([{ role: 'user', content: '在吗' }], null, 100, () => {}))
    assert.ok(次数 >= 2, '限流要重试，不该一次就认输')
  } finally {
    globalThis.fetch = 原来
  }
})

test('余额：不是 deepseek 的接口就查不了（别编数字）', async () => {
  const { 查余额 } = 造模型调用({
    读配置: () => ({ model: 'x', 地址: 'https://api.minimax.io/v1', 钥匙: 'k', 思考: false }),
    取根: () => 假根([{ 名: 'minimax', 地址: 'https://api.minimax.io/v1', 钥匙: 'k' }]),
    用量: {},
  })
  assert.equal(await 查余额(), null, '别家没有 /user/balance，查了也是白查')
})

test('角色：角色卡写「接口：xxx」，这个角色就走那把钥匙', async () => {
  const 临时 = mkdtempSync(join(tmpdir(), '长命-角色接口-'))
  重置角色管理器()
  try {
    const 管理器 = 取角色管理器()
    let 读到的配置 = null
    管理器.设家当({
      角色根: join(临时, '角色型'),
      archiveRoot: 临时,
      建角色根: async () => ({ 假根: true }),
      装插件: async () => {},
      造模型调用: ({ 读配置 }) => {
        读到的配置 = 读配置
        return { 调模型稳: async () => ({ content: '干完了' }), 判模型: async () => '无' }
      },
      读配置: () => ({ model: 'deepseek-flash', 地址: 'https://api.deepseek.com/v1', 钥匙: '主脑那把', 思考: true }),
      取接口: (名) => (名 === 'minimax'
        ? { 名: 'minimax', 地址: 'https://api.minimax.io/v1', 钥匙: 'minimax那把', 模型: 'MiniMax-M3.1-Flash', 适配器: 'minimax' }
        : null),
      总用量: {},
      选项: {},
    })
    await 管理器.建角色({ 名: '前端', 角色卡: '# 前端\n职责：写界面\n接口：minimax\n' })
    try {
      await 管理器.派角色({ 名: '前端', 任务: '干活' })
    } catch (e) {
      // 桩根没有真会话，活干不完是应该的；我们要看的是它拿到的配置
    }
    assert.ok(读到的配置 !== null, '角色那次请求得带着自己的配置')
    const 读 = 读到的配置()
    assert.equal(读.地址, 'https://api.minimax.io/v1', '角色该走 minimax 的地址')
    assert.equal(读.钥匙, 'minimax那把')
    assert.equal(读.model, 'MiniMax-M3.1-Flash')
    assert.equal(读.适配器, 'minimax')
  } finally {
    rmSync(临时, { recursive: true, force: true })
    重置角色管理器()
  }
})
