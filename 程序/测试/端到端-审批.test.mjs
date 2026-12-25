// 端到端：越界写要审批（2026-12-13）
//
// 为什么要有这条：可写根是「写操作的最后一道门」。门松了是数据安全问题，
// 门卡死了是「它什么都写不了」——两头都难查，所以用一条真链路把它按住：
//   拒绝 → 一个字节都不许落；允许 → 真写进去。
// 测试里目标文件放在系统临时目录（在允许根内、在可写根外），两边都不碰真家。
//
// 2026-12-13 修完的样子：一次越界写**只弹一张卡**（守门那张 approval）。
//   修之前会弹两张——守门的 approval + 工作台重派活的 ask；只答一张的话，
//   工具会卡到 15 秒超时、文件不落盘。
//   修法：守门把「批过哪几条」显式交给下层，下层认得就不再问第二遍。
//   下面两类卡都处理，是为了万一哪天又多弹一张还能答得动，不是预期会弹两张。
import test from 'node:test'
import assert from 'node:assert/strict'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { 用宿主, 读事件, 带超时 } from './端到端-公共.mjs'

/** 一边收流一边答卡：approval 走 /approve，ask 走 /answer。返回 { 文本, 张们 }。 */
async function 边读边答(宿主, 答, 允许, 毫秒 = 40000) {
  const 读 = 答.body.getReader()
  const 解 = new TextDecoder()
  let 缓 = ''
  let 文本 = ''
  const 张们 = []
  const 死线 = Date.now() + 毫秒
  while (Date.now() < 死线) {
    // 每一读都要死线：流不收的话读.read() 永不返回，整个套件会挂死而不是报错。
    const { done, value } = await 带超时(读.read(), Math.max(500, 死线 - Date.now()), '等流')
    if (done) break
    const 块 = 解.decode(value, { stream: true })
    文本 += 块
    缓 += 块
    let 切 = 缓.indexOf('\n\n')
    while (切 >= 0) {
      const 段 = 缓.slice(0, 切)
      缓 = 缓.slice(切 + 2)
      for (const 件 of 读事件(段)) {
        if (件?.kind === 'approval') {
          const 回 = await 宿主.发('/approve', { id: 件.id, 允许 })
          const 体 = await 回.json().catch(() => ({}))
          张们.push({ 类: 'approval', id: 件.id, ok: 体?.ok === true })
        } else if (件?.kind === 'ask') {
          const 回 = await 宿主.发('/answer', { id: 件.id, 答案: 允许 ? '允许一次' : '拒绝' })
          const 体 = await 回.json().catch(() => ({}))
          张们.push({ 类: 'ask', id: 件.id, ok: 体?.ok === true })
        }
      }
      切 = 缓.indexOf('\n\n')
    }
  }
  return { 文本, 张们 }
}

async function 走一遍(允许) {
  let 状态 = 0
  let 说明 = ''
  await 用宿主((上下) => (上下.序号 === 0
    ? { 工具: [{ 名: 'write_file', 参数: JSON.stringify({ path: join(上下.临时, '越界-写.txt'), content: '越界测试' }) }] }
    : { 正文: 允许 ? '写完了。' : '没写成。' }), async (宿主) => {
    const 目标 = join(宿主.临时, '越界-写.txt')
    const 答 = await 宿主.发('/chat', { messages: [{ role: 'user', content: '往可写根外面写一个文件' }] })
    状态 = 答.status
    assert.equal(答.status, 200, '这一轮没起来')

    const 果 = await 边读边答(宿主, 答, 允许)
    // 2026-12-13 修完的验收：一次越界写**只许弹一张卡**（守门那张 approval）。
    // 以前还会多一张工作台的 ask —— 只答一张就卡 15 秒超时。
    assert.equal(果.张们.length, 1, '一次越界写应当只弹一张卡，实际弹了：' + JSON.stringify(果.张们))
    assert.equal(果.张们[0].类, 'approval', '这张卡应当是审批卡，不是提问卡')
    assert.ok(果.张们[0].ok, '审批卡没被受理')
    说明 = 果.张们.map((张) => 张.类).join('+')

    const 尾巴 = 果.文本.slice(-400)
    if (允许) {
      assert.ok(existsSync(目标), '点了允许，文件却没落盘（答了：' + 说明 + '）。这一轮结尾：' + 尾巴)
      assert.equal(readFileSync(目标, 'utf8'), '越界测试', '落盘内容不对')
    } else {
      assert.equal(existsSync(目标), false, '点了拒绝，文件居然落了盘（答了：' + 说明 + '）')
    }
  // 2026-12-25：站「工作区档」上验（DSH_SANDBOX=1）——「完全权限」下守门不问，这条路测的是会问的那档。
  }, { 环境: { DSH_SANDBOX: '1' } })
  return { 状态, 说明 }
}

test('端到端：越界写弹审批卡 —— 拒绝不落盘', async () => {
  const 果 = await 走一遍(false)
  assert.equal(果.状态, 200)
})

test('端到端：越界写弹审批卡 —— 允许才落盘', async () => {
  const 果 = await 走一遍(true)
  assert.equal(果.状态, 200, '允许之后这一轮没正常结束（答了：' + 果.说明 + '）')
})
