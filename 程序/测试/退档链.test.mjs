// 退档链测试（2026-12-13）
// 规矩：只测纯逻辑，不起真容器。
// 真容器的探测是事实探测（隔离档.js），跑一次要起真容器，慢且依赖机器状态，放手测。
import test from 'node:test'
import assert from 'node:assert/strict'
import { 判档, 走退档链, 档位们, 链档们, 档位说明 } from '../插件/隔离档.js'

test('容器档：四项事实齐了才算过', () => {
  const 好 = { 写工作区: true, 写外部: false, 读外部: false, 能网: false }
  assert.equal(判档('容器', 好).可用, true)
  const 网通 = { ...好, 能网: true }
  assert.equal(判档('容器', 网通).可用, false)
  assert.match(判档('容器', 网通).缺口们.join('；'), /外网通着/)
  const 读得到 = { ...好, 读外部: true }
  assert.equal(判档('容器', 读得到).可用, false)
  assert.match(判档('容器', 读得到).缺口们.join('；'), /读得到/)
})

test('受限令牌档：写不进工作区是正常的，不算缺口', () => {
  const 事实 = { 写工作区: false, 写外部: false, 读外部: true, 能网: false }
  const 判 = 判档('受限令牌', 事实)
  assert.equal(判.可用, true)
  assert.deepEqual(判.缺口们, [], '「写不进工作区」不该算缺口——写盘由父进程裁决代劳')
})

test('受限令牌档：外部写得进去就是没挡住', () => {
  const 判 = 判档('受限令牌', { 写外部: true, 读外部: true })
  assert.equal(判.可用, false)
  assert.match(判.缺口们.join('；'), /没挡住/)
})

test('退档链：容器起不来就退受限令牌，并说清为什么', async () => {
  const 起过 = []
  const 果 = await 走退档链({
    探: async (档) => ({ 可用: true, 原因: 档 + ' 探针过了' }),
    起: async (档) => { 起过.push(档); return 档 !== '容器' },
  })
  assert.equal(果.档, '受限令牌')
  assert.equal(果.失败, false)
  assert.deepEqual(起过, ['容器', '受限令牌'])
  assert.equal(果.走过[0].结果, '起不来')
  assert.match(果.走过[0].原因, /没就绪/)
})

test('退档链：探不过的档直接跳过，不浪费一次起', async () => {
  const 起过 = []
  const 果 = await 走退档链({
    探: async (档) => (档 === '容器' ? { 可用: false, 原因: '启动器-容器.exe 不在' } : { 可用: true, 原因: '过' }),
    起: async (档) => { 起过.push(档); return true },
  })
  assert.equal(果.档, '受限令牌')
  assert.deepEqual(起过, ['受限令牌'], '探不过的档不该起')
  assert.equal(果.走过[0].结果, '不可用')
  assert.match(果.走过[0].原因, /启动器-容器/)
})

test('退档链：全都不成就说全都不成，不装作成功', async () => {
  const 果 = await 走退档链({
    探: async () => ({ 可用: true, 原因: '过' }),
    起: async () => false,
  })
  assert.equal(果.失败, true)
  assert.equal(果.档, null)
  assert.equal(果.走过.length, 链档们.length, '走过的每一档都该记下来')
})

test('受限令牌档：外网通着就是没禁住网，这一档不能算可用', () => {
  // 2026-12-13 堵的洞：这一档承诺「挡写 + 禁网」。禁网靠防火墙挡专用 node 副本，
  // 副本不在或规则没建，禁网就没做——插件却照样跑起来了。
  const 判 = 判档('受限令牌', { 写工作区: false, 写外部: false, 读外部: true, 能网: true })
  assert.equal(判.可用, false)
  assert.match(判.缺口们.join('；'), /外网通着/)
})

test('受限令牌档：禁网做到了才算过', () => {
  const 判 = 判档('受限令牌', { 写工作区: false, 写外部: false, 读外部: true, 能网: false })
  assert.equal(判.可用, true)
})

test('放行档不自动兜底：自动链只有容器和受限令牌', () => {
  assert.deepEqual(链档们, ['容器', '受限令牌'])
  assert.ok(!链档们.includes('放行'), '放行是「什么都不挡」，不能当成自动降档的落点')
  assert.deepEqual(档位们, ['容器', '受限令牌', '放行'], '放行档本身还在——要人显式指定')
})

test('档位从强到弱，三档都有说明', () => {
  assert.deepEqual(档位们, ['容器', '受限令牌', '放行'])
  for (const 档 of 档位们) {
    assert.equal(typeof 档位说明[档], 'string')
    assert.notEqual(档位说明[档], '')
  }
})