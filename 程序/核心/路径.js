// 路径（2026-11-29 搬家第一刀）
// 所有「东西放哪」只在这一个文件里写。别处一律调它，不许自己拼 join。
// 两个参数：
//   archiveRoot —— 归档根（现在指 记忆\代谢\茅房）
//   base        —— 程序自己的根（用来从零算「代谢\茅房」这种）

import { dirname, join } from 'node:path'

/** 家目录（记忆目录）：归档根的上一级。
 *  2026-11-30 修：原来写成上两级，指到了家外面去——判断库、索引、水合全找不到。
 *  活插件里是 join(root,'..','人格')，也就是「茅房的上一级」。
 */
export function 家目录(archiveRoot) {
  return dirname(String(archiveRoot))
}

/** 人格目录（判断、关系史、画像、关系卡都在这）。 */
export function 人格目录(archiveRoot) {
  return join(家目录(archiveRoot), '人格')
}

/**
 * 提示词目录：<家>\提示词（蒸法提示词，可改可删；这台机器自己的，不进版本库）。
 * 跟人格目录平级：一个是人，一个是「怎么做」。
 */
export function 提示词目录(archiveRoot) {
  return join(家目录(archiveRoot), '提示词')
}

/** 茅房索引目录（单元.jsonl、标签.json）。 */
export function 索引目录(archiveRoot) {
  return join(家目录(archiveRoot), '茅房索引')
}

/** 索引文件（一条话一行）。 */
export function 索引文件(archiveRoot) {
  return join(索引目录(archiveRoot), '单元.jsonl')
}

/** 标签文件（经历/技术/其他）。 */
export function 标签文件(archiveRoot) {
  return join(索引目录(archiveRoot), '标签.json')
}

/** 代谢日志目录（开关、日志、摘要块注册）。 */
export function 日志目录(archiveRoot) {
  return join(家目录(archiveRoot), '代谢日志')
}

/** 开关文件。 */
export function 开关文件(archiveRoot) {
  return join(日志目录(archiveRoot), '开关.json')
}

/** 摘要块待压 / 注册。 */
export function 待压摘要文件(archiveRoot) {
  return join(日志目录(archiveRoot), '待压摘要.json')
}
export function 摘要块注册文件(archiveRoot) {
  return join(日志目录(archiveRoot), '摘要块注册.json')
}

/** 摘要回填（正文 + 已注入标记）。 */
export function 摘要回填文件(archiveRoot) {
  return join(家目录(archiveRoot), '摘要回填.md')
}
export function 摘要回填标记(archiveRoot) {
  return join(家目录(archiveRoot), '摘要回填.已注入')
}

/** 时间线。 */
export function 时间线文件(archiveRoot) {
  return join(家目录(archiveRoot), '时间线.jsonl')
}

/** 判断库 / 关系史 / 判断向量 / 关系卡的两张卡。 */
export function 判断库文件(archiveRoot) {
  return join(人格目录(archiveRoot), '判断.jsonl')
}
export function 关系史文件(archiveRoot) {
  return join(人格目录(archiveRoot), '关系史.jsonl')
}
export function 画像候选文件(archiveRoot) {
  return join(人格目录(archiveRoot), '画像候选.jsonl')
}
export function 判断向量文件(archiveRoot) {
  return join(人格目录(archiveRoot), '判断向量.json')
}
export function 关系卡状态文件(archiveRoot) {
  return join(人格目录(archiveRoot), 'M状态.md')
}
export function 关系卡文件(archiveRoot) {
  return join(人格目录(archiveRoot), '关系.md')
}
export function 关系卡游标文件(archiveRoot) {
  return join(人格目录(archiveRoot), '.关系卡游标')
}

/** 画像三件套 + 宪法。 */
export function 画像文件(archiveRoot, 名字) {
  return join(人格目录(archiveRoot), 名字)
}

/** 工作区：家目录再往上一层。 */
export function 工作区(archiveRoot) {
  return dirname(家目录(archiveRoot))
}

/** 从程序根算归档根（base 是程序目录）。 */
export function 归档根(base) {
  return join(base, '代谢', '茅房')
}

/** 从程序根算索引目录。 */
export function 索引根(base) {
  return join(base, '代谢', '茅房索引')
}

/** 从程序根算日志目录。 */
export function 日志根(base) {
  return join(base, '代谢', '代谢日志')
}
