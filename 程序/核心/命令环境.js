// 命令环境（2027-01-02）
//
// 干什么：给宿主起的子进程（沙箱执行器、命令行壳）准备一份环境。
//
// 为什么要有：内核 readEnv() 把 小宿主/.env 读进了 process.env（模型钥匙、语音钥匙都在里头），
// 而子进程默认整份继承——spawn 不给 env 就是继承，CreateProcessAsUser 的 lpEnvironment=0 也是继承。
// 命令跑在沙箱里，但沙箱只挡写、不挡读，也不挡出站网络（实测：沙箱里 fetch 127.0.0.1 通，
// 出站也通）。于是「命令读得到钥匙 + 命令出得去网」= 一条完整的外泄路径，全程没有审批卡。
//
// 容器档早就在 隔离档.js 的 容器环境() 里做过同一件事（提交 ab982dd「容器环境收紧」：
// 「内核 .env 里的 DEEPSEEK_API_KEY、CUSTOM_TTS_API_KEY 等不再漏进容器」），
// 这里把同样的口径补到命令这条路上——同一个病，两条路，只修了一条。
//
// 规矩：只留系统跑命令必需的键，绝不整份继承 process.env。
// 你还有别的环境变量要留给命令？配置里写「命令环境键」——只放键名，值从宿主环境取。

/**
 * 系统跑命令要用的键。少一个就可能让某个工具起不来，所以宁可多留几个无害的。
 * 注意这里面一个都不能是密钥类的。
 */
const 系统键们 = [
  'SystemRoot', 'windir', 'SystemDrive', 'ComSpec', 'PATHEXT', 'PATH',
  'TEMP', 'TMP', 'TMPDIR',
  'USERPROFILE', 'HOMEDRIVE', 'HOMEPATH', 'HOME',
  'APPDATA', 'LOCALAPPDATA', 'PROGRAMDATA',
  'ProgramFiles', 'ProgramFiles(x86)', 'ProgramW6432',
  'NUMBER_OF_PROCESSORS', 'PROCESSOR_ARCHITECTURE', 'PROCESSOR_IDENTIFIER', 'OS',
  'USERNAME', 'USERDOMAIN', 'COMPUTERNAME',
  'PSModulePath', 'LANG', 'LC_ALL', 'TZ',
  'DISPLAY', 'TERM', 'COLORTERM', 'NO_COLOR', 'FORCE_COLOR'
]

/**
 * 造一份给命令用的环境。
 * @param {string[]} 额外键们 配置里点名的键（用户自己要的，照给；值从宿主环境取）。
 * @param {string} 临时目录 临时区放哪儿。给了就把 TEMP/TMP 指过去——
 *   沙箱里系统 TEMP 写不进去（不在可写根），命令要用临时文件就会莫名其妙失败。
 * @returns {object} 可以直接交给 spawn 的 env
 */
export function 命令环境(额外键们 = [], 临时目录 = '') {
  const 出 = {}
  for (const k of 系统键们) {
    const v = process.env[k]
    if (typeof v === 'string' && v !== '') 出[k] = v
  }
  for (const k of Array.isArray(额外键们) ? 额外键们 : []) {
    const 名 = String(k ?? '')
    if (名 === '') continue
    const v = process.env[名]
    if (typeof v === 'string') 出[名] = v
  }
  const 家 = String(临时目录 ?? '')
  if (家 !== '') {
    出.TEMP = 家
    出.TMP = 家
  }
  return 出
}

/** 这份环境里有没有漏出去的钥匙（自检用：跑一遍就知道漏没漏）。 */
export function 泄了哪些(要查的键们 = ['DEEPSEEK_API_KEY', 'CUSTOM_TTS_API_KEY']) {
  const 泄 = []
  for (const k of 要查的键们) {
    const v = process.env[k]
    if (typeof v === 'string' && v !== '') 泄.push(k)
  }
  return 泄
}