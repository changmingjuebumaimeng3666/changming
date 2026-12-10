import { 任务箱 } from 'file:///E:/长命/程序/插件/任务箱.js'

const 箱 = new 任务箱({ log: (m) => console.log(m) })
const 起 = await 箱.启动()
console.log('启动：' + 起)
if (!起) process.exit(1)

try {
  const 加 = await 箱.跑('export default (入) => Number(入.a) + Number(入.b)', { a: 2, b: 3 }, 10000)
  console.log('加法任务 → ' + 加)
} catch (e) { console.log('加法任务 ✗ ' + e.message) }

try {
  await 箱.跑('export default () => { throw new Error("故意炸") }', null, 10000)
  console.log('抛错任务 ✗ 竟然没炸')
} catch (e) { console.log('抛错任务 → ' + e.message) }

try {
  await 箱.跑('export default () => { while (true) {} }', null, 2000)
  console.log('死循环 ✗ 竟然回来了')
} catch (e) { console.log('死循环任务 → ' + e.message) }

箱.停()
process.exit(0)
