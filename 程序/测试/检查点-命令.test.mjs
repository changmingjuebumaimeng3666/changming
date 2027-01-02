// 检查点 · 命令覆盖（2026-12-31）
// 测的是《长命·检查点优化方案》§7 那件事：检查点这张安全网要管住
// run_command / run_background 造成的文件改动。
//
// 分两层测：
//   一、内核层：前像 → 改文件 → 后校验 → 建点 → 退回，这整条链是真的在跑；
//   二、接线层：真起一条命令（powershell 5.1，改一个关键文件），
//      看工具是不是把改动认出来、是不是把话带回了。
//
// 全在系统临时目录里跑，不碰真家。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 造检查点 } from '../核心/检查点.js'
import { 注册 } from '../核心/工具定义/工具-命令.js'
import { 设后台服务 } from '../核心/工具.js'
import * as 后台 from '../插件/后台任务/后台任务.js'

function 造场(配置 = {}) {
  const 根 = mkdtempSync(join(tmpdir(), '检查点命-'))
  const 篮 = join(根, '工作篮')
  const 关键 = join(篮, '关键')
  mkdirSync(关键, { recursive: true })
  const 环 = {
    允许根: 篮, 允许根们: [篮], 可写根们: [篮], 额外根们: [], 地盘根: 篮,
    命令行程序: 'powershell',
    沙箱: { 开: false, 执行器: '', 模式: 'workspace-write', 额外根: [] },
  }
  const 设 = { 关键文件: ['关键/*.md'], 保留份数: 100, 保留天数: 30, ...配置 }
  const 检 = 造检查点({ 工作篮: 篮, 允许根: 篮, 可写根们: [篮], 配置: () => 设 })
  return { 根, 篮, 关键, 环, 检, 设 }
}

function 档路(根, 档号) {
  return join(根, '工作篮', '.检查点', '前像', String(档号) + '.json')
}

test('命令改了关键文件：记一个命令点，内容能退回去', async () => {
  const { 根, 关键, 环, 检 } = 造场()
  const 文件 = join(关键, '重要.md')
  try {
    writeFileSync(文件, '原文', 'utf8')

    const 前 = await 检.命令前像({ 环境: 环, 会话号: 's-cmd', 命令: '改文件' })
    assert.ok(前?.档号, '前像要有档号')
    assert.equal(前.文件数, 1, '关键文件要进前像')
    assert.ok(existsSync(档路(根, 前.档号)), '前像档要落盘（后台任务跨轮次、宿主可能重启）')

    // 前像里的对象不能被清理回收掉：它还没变成点
    await 检.清旧()

    writeFileSync(文件, '被命令改了', 'utf8')
    const 校 = await 检.命令后校验({ 档号: 前.档号, 环境: 环, 会话号: 's-cmd', 命令: '改文件', 退出码: 0 })
    assert.equal(校?.改动数, 1, '要认出这个文件被改了')
    assert.ok(校?.点号, '要建点')
    assert.ok(!existsSync(档路(根, 前.档号)), '校完要把前像档删掉')

    const 点 = await 检.取点(校.点号)
    assert.equal(点.kind, 'cmd', '命令点不能混进 auto：预览退的语义不一样')
    assert.equal(点.entries.length, 1)
    assert.equal(点.entries[0].path, 文件)
    assert.equal(点.entries[0].before.present, true)
    assert.ok(点.entries[0].before.sha256, '前像要有哈希')

    // 退回：文件回到原文
    const 预 = await 检.预览退(校.点号)
    assert.ok(预.token, '预览要出令牌')
    assert.equal(预.actions.filter((a) => a.action === 'restore').length, 1)
    assert.match(String(预.semantics ?? ''), /命令跑之前/)
    const 退 = await 检.确认退(预.token, { 同意: true })
    assert.equal(退.ok, true, JSON.stringify(退))
    assert.equal(readFileSync(文件, 'utf8'), '原文', '要真退回去')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('命令没改关键文件：不建点，不留噪音', async () => {
  const { 根, 关键, 环, 检 } = 造场()
  const 文件 = join(关键, '安静.md')
  try {
    writeFileSync(文件, '原文', 'utf8')
    const 前 = await 检.命令前像({ 环境: 环, 会话号: 's-cmd2', 命令: '只是看看' })
    assert.ok(前?.档号)
    const 校 = await 检.命令后校验({ 档号: 前.档号, 环境: 环, 会话号: 's-cmd2', 命令: '只是看看', 退出码: 0 })
    assert.equal(校?.改动数, 0)
    assert.equal(校?.点号, null, '没改就不该建点')
    const 列 = await 检.列点()
    assert.equal(列.length, 0, '库里不该多出点')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('命令新建了关键文件：点里记着，退回时删掉', async () => {
  const { 根, 关键, 环, 检 } = 造场()
  try {
    const 前 = await 检.命令前像({ 环境: 环, 会话号: 's-new', 命令: '新建' })
    const 新文件 = join(关键, '新建.md')
    writeFileSync(新文件, '命令建的', 'utf8')

    const 校 = await 检.命令后校验({ 档号: 前.档号, 环境: 环, 会话号: 's-new', 命令: '新建', 退出码: 0 })
    assert.equal(校?.改动数, 1)
    const 点 = await 检.取点(校.点号)
    assert.equal(点.entries[0].before.present, false, '命令前没有它')
    assert.equal(点.entries[0].after.present, true)

    const 预 = await 检.预览退(校.点号)
    assert.equal(预.actions.filter((a) => a.action === 'delete').length, 1, '退回动作是删掉它')
    const 退 = await 检.确认退(预.token, { 同意: true })
    assert.equal(退.ok, true, JSON.stringify(退))
    assert.equal(existsSync(新文件), false, '命令新建的文件要真被删掉')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('命令删了关键文件：点里记着，退回时恢复', async () => {
  const { 根, 关键, 环, 检 } = 造场()
  const 文件 = join(关键, '被删.md')
  try {
    writeFileSync(文件, '原文在这里', 'utf8')
    const 前 = await 检.命令前像({ 环境: 环, 会话号: 's-del', 命令: '删文件' })
    rmSync(文件)

    const 校 = await 检.命令后校验({ 档号: 前.档号, 环境: 环, 会话号: 's-del', 命令: '删文件', 退出码: 0 })
    assert.equal(校?.改动数, 1, '删了也要算改动')
    const 点 = await 检.取点(校.点号)
    assert.equal(点.entries[0].before.present, true)
    assert.equal(点.entries[0].after.present, false)

    const 预 = await 检.预览退(校.点号)
    assert.equal(预.actions.filter((a) => a.action === 'restore').length, 1)
    const 退 = await 检.确认退(预.token, { 同意: true })
    assert.equal(退.ok, true, JSON.stringify(退))
    assert.equal(readFileSync(文件, 'utf8'), '原文在这里', '删掉的文件要能退回来')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('命令之后文件又被改了：算外部改动，默认不覆盖', async () => {
  const { 根, 关键, 环, 检 } = 造场()
  const 文件 = join(关键, '又改.md')
  try {
    writeFileSync(文件, '原文', 'utf8')
    const 前 = await 检.命令前像({ 环境: 环, 会话号: 's-ext', 命令: '改' })
    writeFileSync(文件, '命令改的', 'utf8')
    const 校 = await 检.命令后校验({ 档号: 前.档号, 环境: 环, 会话号: 's-ext', 命令: '改', 退出码: 0 })
    assert.equal(校?.改动数, 1)

    // 命令跑完之后，人又改了一遍
    writeFileSync(文件, '人后来改的', 'utf8')
    const 预 = await 检.预览退(校.点号)
    assert.equal(预.externalChanged, true, '要认出这是外部改动')
    assert.ok(预.skipped.some((x) => x.reason === 'external_changed'), '要列进跳过项')
    assert.equal(预.actions.filter((a) => a.path === 文件).length, 0, '默认不动它')
    assert.equal(readFileSync(文件, 'utf8'), '人后来改的', '没同意就不能动文件')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('白名单空 / 命令覆盖关掉：不留前像，也就不管命令', async () => {
  const { 根, 环, 检 } = 造场({ 关键文件: [], 命令全量: false })
  try {
    const 空 = await 检.命令前像({ 环境: 环, 会话号: 's-off', 命令: 'x' })
    assert.equal(空?.跳过, true)
    assert.match(String(空?.原因 ?? ''), /关键文件/)
  } finally { rmSync(根, { recursive: true, force: true }) }

  const 场2 = 造场({ 命令覆盖: false })
  try {
    const 关 = await 场2.检.命令前像({ 环境: 场2.环, 会话号: 's-off2', 命令: 'x' })
    assert.equal(关?.跳过, true)
    assert.match(String(关?.原因 ?? ''), /命令覆盖/)
  } finally { rmSync(场2.根, { recursive: true, force: true }) }
})

test('排除目录和敏感文件：白名单点了也不进点', async () => {
  const { 根, 篮, 环, 检 } = 造场({ 关键文件: ['关键/*.md', '回收/*.md', '关键/*.key'] })
  try {
    mkdirSync(join(篮, '回收'), { recursive: true })
    writeFileSync(join(篮, '回收', '不要.md'), 'x', 'utf8')
    writeFileSync(join(篮, '关键', '秘密.key'), 'x', 'utf8')
    writeFileSync(join(篮, '关键', '正常.md'), 'x', 'utf8')

    const 前 = await 检.命令前像({ 环境: 环, 会话号: 's-skip', 命令: 'x' })
    assert.equal(前.文件数, 1, '只有正常那个进前像')
    assert.ok(前.跳过数 >= 1, '排除目录和敏感文件要记跳过原因')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('命令点有自己的一份配额：不挤掉自动点', async () => {
  const { 根, 篮, 环, 检 } = 造场({ 保留份数: 2, 命令点保留份数: 2 })
  const 文件 = join(篮, '自动.txt')
  try {
    // 两个自动点（文件工具那条路）
    for (const [i, 文] of ['一', '二'].entries()) {
      // 锚点要不一样：同一会话同一锚点是一个自动点（自动态按会话|锚点记）
      writeFileSync(文件, 文, 'utf8')
      const 凭 = await 检.自动前像({ 会话号: 's-auto', 锚seq: i + 1, 路径: 文件, 操作: 'write_file' })
      writeFileSync(文件, 文 + '改', 'utf8')
      await 检.自动记后(凭, { 成功: true })
    }
    // 三个命令点
    for (const 文 of ['甲', '乙', '丙']) {
      const 前 = await 检.命令前像({ 环境: 环, 会话号: 's-cmd3', 命令: 文 })
      const 键 = join(篮, '关键', 文 + '.md')
      writeFileSync(键, 文, 'utf8')
      await 检.命令后校验({ 档号: 前.档号, 环境: 环, 会话号: 's-cmd3', 命令: 文, 退出码: 0 })
    }
    await 检.清旧()
    const 列 = await 检.列点()
    assert.equal(列.filter((p) => p.kind === 'auto').length, 2, '自动点不能被命令点顶掉')
    assert.equal(列.filter((p) => p.kind === 'cmd').length, 2, '命令点按自己的配额裁')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('接线层：真跑一条命令改了关键文件，工具要认出来并把话带回去', async () => {
  const { 根, 关键, 环, 检 } = 造场()
  const 文件 = join(关键, '接线.md')
  // 让后台任务把输出和审计写到临时目录里，别碰真的工作篮
  后台.设地盘(环.地盘根)
  设后台服务(() => ({
    起: (命令, 选项) => 后台.起(命令, 选项),
    读: (编号) => 后台.读(编号),
    停: (编号) => 后台.停(编号),
    列: () => 后台.列(),
    列数据: () => 后台.列数据(),
  }))
  const 工具们 = {}
  注册({ 注册: (定义, 执行) => { 工具们[定义.name] = 执行 } })
  try {
    writeFileSync(文件, '原文', 'utf8')
    const 跑 = await 工具们.run_command({
      command: "Set-Content -LiteralPath '" + 文件 + "' -Value '被命令改了' -Encoding UTF8",
      timeout_ms: 30000,
    }, { 环境: 环, 会话号: 's-e2e', 检查点: 检 })
    if (String(跑).includes('起不来')) return   // 这台机器没有 powershell，跳过
    assert.equal(readFileSync(文件, 'utf8').includes('被命令改了'), true, '命令要真把文件改了')
    assert.match(String(跑), /关键文件/, '工具回话里要说清改了关键文件：' + String(跑))

    const 列 = await 检.列点()
    const 点 = 列.find((p) => p.kind === 'cmd')
    assert.ok(点, '要留下一个命令点')
    assert.equal(点.entries.length, 1)
    assert.equal(点.entries[0].path, 文件)

    // 退回能把文件退回去
    const 预 = await 检.预览退(点.id)
    const 退 = await 检.确认退(预.token, { 同意: true })
    assert.equal(退.ok, true, JSON.stringify(退))
    assert.equal(readFileSync(文件, 'utf8'), '原文', '要真退回去')
  } finally { rmSync(根, { recursive: true, force: true }) }
})