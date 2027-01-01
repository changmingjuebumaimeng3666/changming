// 状态仓（2026-12-12）：全界面共用的数据只取一次。
//
// 为什么要有：原来 45 处 fetch 各取各的，/models、/ui-plugin 清单、/kernel、/sandbox
// 这几份数据都被两三处重复取；余额、用量、模型徽标、切完页签的状态因此对不上。
// 这里只做三件事：同一个键并发只发一个请求（去重）、拿到就广播（谁在看谁跟着变）、
// 改完能作废重取（别人自动跟上）。
//
// 这个文件不依赖 React、也不碰浏览器全局，所以能直接进 node --test。

/** 键 → { 快照, 承诺 }。快照每次写都换新对象，读的人靠引用判断变没变。 */
const 仓 = new Map()
const 订户 = new Set()

/** 没取过的键统一回这个（引用稳定，读的人不会白渲染）。 */
const 空快照 = Object.freeze({ 数据: null, 错: null, 加载中: false, 时刻: 0 })

function 通知() {
  for (const 回调 of 订户) 回调()
}

function 条(键) {
  let t = 仓.get(键)
  if (t === undefined) {
    t = { 快照: 空快照, 承诺: null }
    仓.set(键, t)
  }
  return t
}

/** 订阅：状态变了就回调（useSyncExternalStore 要的就是这个形状）。 */
export function 订阅(回调) {
  订户.add(回调)
  return () => { 订户.delete(回调) }
}

/** 读：当前快照。 */
export function 读(键) {
  return 仓.get(键)?.快照 ?? 空快照
}

/** 写：合并补丁，换一个新快照，通知所有订户。 */
export function 写(键, 补丁) {
  const t = 条(键)
  t.快照 = { ...t.快照, ...补丁 }
  通知()
  return t.快照
}

/** 作废：下次有人要就重取。 */
export function 作废(键) {
  写(键, { 时刻: 0 })
}

/**
 * 载入：这个键的数据还没有、或者已经作废 / 过了保鲜期，就用 取数 去拿。
 *
 * 同一时刻同一个键只发一个请求，后来的搭同一班车——这就是「只取一次」。
 *
 * @param {string} 键
 * @param {() => Promise<any>} 取数
 * @param {{强制?: boolean, 保鲜?: number}} 选项 保鲜：多少毫秒内不重取；0 = 取过就不再自动重取
 * @returns {Promise<any>} 这次拿到的数据
 */
export function 载入(键, 取数, 选项 = {}) {
  const t = 条(键)
  const 强制 = 选项.强制 === true
  const 保鲜 = Number(选项.保鲜 ?? 0)

  if (!强制) {
    if (t.承诺 !== null) return t.承诺                       // 有人正在取：搭车
    if (t.快照.时刻 > 0) {
      if (保鲜 === 0) return Promise.resolve(t.快照.数据)   // 取过了：不自动重取
      if (Date.now() - t.快照.时刻 < 保鲜) return Promise.resolve(t.快照.数据)
    }
  }

  写(键, { 加载中: true })
  const 承诺 = (async () => {
    try {
      const 数据 = await 取数()
      写(键, { 数据, 错: null, 时刻: Date.now() })
      return 数据
    } catch (e) {
      写(键, { 错: e })
      throw e
    } finally {
      if (t.承诺 === 承诺) t.承诺 = null
      写(键, { 加载中: false })
    }
  })()
  t.承诺 = 承诺
  return 承诺
}

/**
 * 起一个轮询：每 毫秒 取一次数。返回一个「停」函数。
 *
 * 为什么要有（2027-01-01）：有些数得自己会动——侧栏的「对话/记忆」数的是当前会话，
 * 换会话、聊完一轮都会变。以前只在挂载时取一次，那个数就一直停在那儿（曾经停在 0）。
 * 放这儿是为了能单测：这个文件不依赖 React。
 *
 * @param {number} 毫秒 间隔；小于等于 0 等于不轮询
 * @param {() => any} 取数 每次要做的事
 * @returns {() => void} 停
 */
export function 起轮询(毫秒, 取数) {
  const 间隔 = Number(毫秒 ?? 0)
  if (间隔 <= 0 || typeof 取数 !== 'function') return () => {}
  const 表 = setInterval(() => { 取数() }, 间隔)
  return () => clearInterval(表)
}

/** 清空（测试用）：把仓里的东西全扔掉。 */
export function 清空() {
  仓.clear()
  通知()
}
