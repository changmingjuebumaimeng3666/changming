// 检查点 · 全量变化扫描（2027-01-03）
// 测的是分层这件事：
//   · 白名单那层存内容 —— 改了能退回去；
//   · 全量那层存元数据 —— 改了能被认出来，但退不回去。
// 以前只有白名单，白名单外的改动没人知道（命令改了就是改了，没人知道改了哪些）。
//
// 全在系统临时目录里跑，不碰真家。
import test from 'node:test'
import assert from 'node:assert/strict'
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync, existsSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { 造检查点 } from '../核心/检查点.js'

function 造场(配置 = {}) {
  const 根 = mkdtempSync(join(tmpdir(), '检查点全-'))
  const 篮 = join(根, '工作篮')
  const 关键 = join(篮, '关键')
  const 别的 = join(篮, '别的')
  mkdirSync(关键, { recursive: true })
  mkdirSync(别的, { recursive: true })
  const 环 = {
    允许根: 篮, 允许根们: [篮], 可写根们: [篮], 额外根们: [], 地盘根: 篮,
    命令行程序: 'powershell',
    沙箱: { 开: false, 执行器: '', 模式: 'workspace-write', 额外根: [] },
  }
  const 设 = { 关键文件: ['关键/*.md'], 保留份数: 100, 保留天数: 30, ...配置 }
  const 检 = 造检查点({ 工作篮: 篮, 允许根: 篮, 可写根们: [篮], 配置: () => 设 })
  return { 根, 篮, 关键, 别的, 环, 检, 设 }
}

test('命令改了白名单以外的文件：要认出来（以前没人知道）', async () => {
  const { 根, 别的, 环, 检 } = 造场()
  try {
    const 目标 = join(别的, '改了.md')
    writeFileSync(目标, '原文', 'utf8')

    const 前 = await 检.命令前像({ 环境: 环, 会话号: 's-full1', 命令: '改文件' })
    assert.ok(前?.档号, '前像要有档号')
    assert.ok(前?.全量数 >= 1, '全量快照要把整根扫一遍：' + JSON.stringify(前))

    writeFileSync(目标, '被命令改了', 'utf8')
    const 校 = await 检.命令后校验({ 档号: 前.档号, 环境: 环, 会话号: 's-full1', 命令: '改文件', 退出码: 0 })
    assert.equal(校?.改动数, 0, '白名单里没有它，不算「改动数」')
    assert.equal(校?.发现数, 1, '但全量层要认出来：' + JSON.stringify(校))
    assert.ok(String(校?.发现们?.[0] ?? '').includes('改了.md'), '要说清是哪个文件')
    assert.ok(existsSync(String(校?.发现清单)), '清单要落盘')
    const 清单 = JSON.parse(readFileSync(String(校.发现清单), 'utf8'))
    assert.equal(清单.文件们.length, 1)
    assert.equal(清单.文件们[0].类型, '变')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('命令新建了白名单以外的文件：也要认出来', async () => {
  const { 根, 别的, 环, 检 } = 造场()
  try {
    const 前 = await 检.命令前像({ 环境: 环, 会话号: 's-full2', 命令: '新建' })
    writeFileSync(join(别的, '新建.md'), '命令建的', 'utf8')
    const 校 = await 检.命令后校验({ 档号: 前.档号, 环境: 环, 会话号: 's-full2', 命令: '新建', 退出码: 0 })
    assert.equal(校?.发现数, 1, JSON.stringify(校))
    const 清单 = JSON.parse(readFileSync(String(校.发现清单), 'utf8'))
    assert.equal(清单.文件们[0].类型, '新')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('命令删了白名单以外的文件：也要认出来', async () => {
  const { 根, 别的, 环, 检 } = 造场()
  try {
    const 目标 = join(别的, '被删.md')
    writeFileSync(目标, '原文', 'utf8')
    const 前 = await 检.命令前像({ 环境: 环, 会话号: 's-full3', 命令: '删文件' })
    rmSync(目标)
    const 校 = await 检.命令后校验({ 档号: 前.档号, 环境: 环, 会话号: 's-full3', 命令: '删文件', 退出码: 0 })
    assert.equal(校?.发现数, 1, JSON.stringify(校))
    const 清单 = JSON.parse(readFileSync(String(校.发现清单), 'utf8'))
    assert.equal(清单.文件们[0].类型, '删')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('白名单里的文件改了：两层都认（改动数 + 发现数）', async () => {
  const { 根, 关键, 环, 检 } = 造场()
  try {
    const 文件 = join(关键, '重要.md')
    writeFileSync(文件, '原文', 'utf8')
    const 前 = await 检.命令前像({ 环境: 环, 会话号: 's-full5', 命令: '改文件' })
    writeFileSync(文件, '被命令改了', 'utf8')
    const 校 = await 检.命令后校验({ 档号: 前.档号, 环境: 环, 会话号: 's-full5', 命令: '改文件', 退出码: 0 })
    assert.equal(校?.改动数, 1, '白名单那层要认出来')
    assert.equal(校?.发现数, 0, '同一件事已经算过「改动数」，不重复报')
    assert.ok(校?.点号, '要建点（能退回去）')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('全量层关掉：就只管白名单（老行为，不该被顺手改掉）', async () => {
  const { 根, 别的, 环, 检 } = 造场({ 命令全量: false })
  try {
    const 目标 = join(别的, '改了.md')
    writeFileSync(目标, '原文', 'utf8')
    const 前 = await 检.命令前像({ 环境: 环, 会话号: 's-full4', 命令: '改文件' })
    writeFileSync(目标, '被命令改了', 'utf8')
    const 校 = await 检.命令后校验({ 档号: 前.档号, 环境: 环, 会话号: 's-full4', 命令: '改文件', 退出码: 0 })
    assert.equal(校?.改动数, 0)
    assert.equal(校?.发现数 ?? 0, 0, '关了全量层就只管白名单')
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('宿主自己写的不算到命令头上：代谢日志、时间线不报，用户文件照报', async () => {
  const { 根, 篮, 环, 检 } = 造场()
  try {
    const 模型 = join(篮, '代谢日志', '模型')
    const 用户 = join(篮, '论文')
    mkdirSync(模型, { recursive: true })
    mkdirSync(用户, { recursive: true })
    writeFileSync(join(模型, '前一个.onnx'), '旧', 'utf8')
    writeFileSync(join(篮, '时间线.jsonl'), '一行\n', 'utf8')
    const 用户文件 = join(用户, '草稿.md')
    writeFileSync(用户文件, '原文', 'utf8')

    const 前 = await 检.命令前像({ 环境: 环, 会话号: 's-full6', 命令: '改文件' })
    // 宿主在同一个窗口里自己写：下模型、刷时间线、写心跳状态
    writeFileSync(join(模型, 'model_quantized.onnx'), '新下的模型', 'utf8')
    writeFileSync(join(篮, '时间线.jsonl'), '一行\n两行\n', 'utf8')
    writeFileSync(join(篮, '代谢日志', '心跳状态.json'), '{}', 'utf8')
    // 命令真改了用户文件
    writeFileSync(用户文件, '被命令改了', 'utf8')

    const 校 = await 检.命令后校验({ 档号: 前.档号, 环境: 环, 会话号: 's-full6', 命令: '改文件', 退出码: 0 })
    assert.equal(校?.发现数, 1, '只该报命令真改的那一个：' + JSON.stringify(校?.发现们))
    assert.ok(String(校?.发现们?.[0] ?? '').includes('草稿.md'), '报的是用户文件，不是模型缓存：' + JSON.stringify(校?.发现们))
  } finally { rmSync(根, { recursive: true, force: true }) }
})

test('全量排除设成空数组：恢复整根都算（宿主写的也报）', async () => {
  const { 根, 篮, 环, 检 } = 造场({ 全量排除: [] })
  try {
    const 模型 = join(篮, '代谢日志', '模型')
    mkdirSync(模型, { recursive: true })
    const 前 = await 检.命令前像({ 环境: 环, 会话号: 's-full7', 命令: '下模型' })
    writeFileSync(join(模型, 'model_quantized.onnx'), '新下的模型', 'utf8')
    const 校 = await 检.命令后校验({ 档号: 前.档号, 环境: 环, 会话号: 's-full7', 命令: '下模型', 退出码: 0 })
    assert.equal(校?.发现数, 1, '排除表清了就整根都算：' + JSON.stringify(校?.发现们))
    assert.ok(String(校?.发现们?.[0] ?? '').includes('model_quantized.onnx'))
  } finally { rmSync(根, { recursive: true, force: true }) }
})