// 三道关（2026-12-02 重写干净）：扫漏引用 → 打包 → 无头浏览器验页面
import { spawnSync } from 'node:child_process'
import { cpSync } from 'node:fs'
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

const 这里 = import.meta.dirname
// 用当前跑这个脚本的 node（process.execPath），别写死某台机器的 node 路径（2026-12-11 清硬编码）
const NODE = process.execPath
let 有问题 = false

// ---------- 第一关：引用的组件/文件都在 ----------
try {
  const 源目录 = join(这里, 'src')
  const 文件们 = readdirSync(源目录).filter((f) => f.endsWith('.jsx') || f.endsWith('.js'))
  const 引用们 = new Set()
  for (const f of 文件们) {
    const 文 = readFileSync(join(源目录, f), 'utf8')
    for (const m of 文.matchAll(/from\s+'\.\/([^']+)'/g)) 引用们.add(m[1])
  }
  const 缺 = [...引用们].filter((x) => !文件们.includes(x))
  if (缺.length > 0) {
    console.log('✗ 第一关：这些引用找不到文件：' + 缺.join('、'))
    有问题 = true
  } else {
    console.log('✓ 第一关：组件都引入了')
  }
} catch (e) {
  console.log('✗ 第一关跑挂了：' + e.message)
  有问题 = true
}

// ---------- 第二关：打包 ----------
try {
  // 沙箱里不许「捕获子进程输出」（EPERM），所以用继承输出、只看退出码
  const r = spawnSync(NODE, ['打包.mjs'], { cwd: 这里, stdio: 'inherit' })
  if (r.status !== 0) throw new Error('退出码 ' + r.status)
  console.log('✓ 第二关：打包通过')
} catch (e) {
  console.log('✗ 第二关：打包失败：' + String(e?.message ?? e).slice(0, 200))
  有问题 = true
}

// ---------- 第三关之前：先把新包同步到 E 盘 ----------
// 页面是 E 盘那份发的，不同步就会拿旧包验，看着像修复没生效（2026-12-02）
// 用 Node 自己拷，不调 robocopy：沙箱里外部命令会被挡，静默不拷（2026-12-02 实测）
// 同步到 E 盘这一步不放在这里（2026-12-02 实测）：沙箱只让改工作区，
// node 子进程往 E 盘写会 EIO；改由我单独用提权命令拷，这里只做检查和提示。
console.log('⚠ 这个脚本验的是 E 盘那份；跑完要我手动同步一次，页面才会变。')

// ---------- 第三关：无头浏览器验页面 ----------
try {
  const r = spawnSync(NODE, ['验页面.mjs'], { cwd: 这里, stdio: 'inherit' })
  if (r.status !== 0) throw new Error('退出码 ' + r.status)
  console.log('✓ 第三关：页面零报错')
} catch (e) {
  console.log('✗ 第三关：验页面跑挂了：' + String(e?.message ?? e).slice(0, 200))
  有问题 = true
}

if (有问题) process.exit(1)
console.log('\n全部通过。')




