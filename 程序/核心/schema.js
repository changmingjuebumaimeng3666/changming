// 程序 · 核心 · schema（2027-01-01）
//
// 最小 JSON Schema 校验器（draft-07 的常用子集）。
// 为什么自己写：长命零运行时依赖，结构化输出不该为了校验拉一个依赖进来。
//
// 支持：type、required、properties、additionalProperties(false)、items、enum、
//       minimum、maximum、minLength、maxLength、pattern。
// 不支持：$ref、anyOf、oneOf、allOf、if/then/else、format。
//
// 最重要的一条：**不会验的就不许装作验过了**。
// 遇到不认识的关键字，报一条毛病（而不是默默放过）——
// 外面拿到「过了」两个字，就以为契约真的成立过。

import { readFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'

/** 认识的、且真的会验的关键字。 */
const 会验的 = new Set([
  'type', 'required', 'properties', 'additionalProperties', 'items',
  'enum', 'minimum', 'maximum', 'minLength', 'maxLength', 'pattern',
])

/** 认识的、只是注解（不影响校验结果）。 */
const 是注解 = new Set([
  '$schema', '$id', 'title', 'description', 'default', 'examples', 'definitions', '$defs',
])

/** 读一份 schema 文件。读不了就抛错——不装作「没有 schema」。 */
export function 读schema(路径) {
  const 全 = resolve(String(路径 ?? ''))
  if (!existsSync(全)) throw new Error('schema 文件不在：' + 全)
  try {
    return JSON.parse(readFileSync(全, 'utf8').replace(/^\uFEFF/, ''))
  } catch (e) {
    throw new Error('schema 文件 JSON 坏了：' + 全 + '（' + String(e?.message ?? e) + '）')
  }
}

/** 这个值是不是这个类型。 */
function 合(值, 型) {
  switch (型) {
    case 'object': return 值 !== null && typeof 值 === 'object' && !Array.isArray(值)
    case 'array': return Array.isArray(值)
    case 'string': return typeof 值 === 'string'
    case 'number': return typeof 值 === 'number' && Number.isFinite(值)
    case 'integer': return typeof 值 === 'number' && Number.isInteger(值)
    case 'boolean': return typeof 值 === 'boolean'
    case 'null': return 值 === null
    default: return null // 不认识的类型名：返回 null 表示「不会验」
  }
}

/**
 * 校一份值对不对得上 schema。
 * @param {*} 值 被校的值
 * @param {object} schema schema
 * @param {string} [路] 路径（毛病要说清在哪儿）
 * @returns {{过:boolean, 毛病们:{路:string,说:string}[]}}
 */
export function 校(值, schema, 路 = '$') {
  const 毛病们 = []
  走(值, schema, 路, 毛病们)
  return { 过: 毛病们.length === 0, 毛病们 }
}

function 走(值, schema, 路, 毛病们) {
  if (!schema || typeof schema !== 'object') return
  for (const 名 of Object.keys(schema)) {
    if (会验的.has(名) || 是注解.has(名)) continue
    毛病们.push({ 路, 说: '不会验这个关键字：' + 名 + '（换个写法，或者别指望它）' })
  }

  // type
  if (schema.type !== undefined) {
    const 们 = Array.isArray(schema.type) ? schema.type : [schema.type]
    let 有一个会验 = true
    let 对了 = false
    for (const 型 of 们) {
      const 判 = 合(值, 型)
      if (判 === null) { 有一个会验 = false; continue }
      if (判) 对了 = true
    }
    if (!有一个会验) {
      毛病们.push({ 路, 说: '不会验这个类型名：' + 们.join('、') })
    } else if (!对了) {
      毛病们.push({ 路, 说: '该是 ' + 们.join(' 或 ') + '，其实是 ' + 看(值) })
      return // 类型都不对，里面就不用看了
    }
  }

  // enum
  if (Array.isArray(schema.enum)) {
    const 名单 = schema.enum.map((x) => String(x))
    if (!名单.includes(String(值))) {
      毛病们.push({ 路, 说: '只能是 ' + 名单.join('、') + ' 之一，其实是「' + String(值) + '」' })
    }
  }

  // 数字
  if (typeof 值 === 'number' && Number.isFinite(值)) {
    if (typeof schema.minimum === 'number' && 值 < schema.minimum) {
      毛病们.push({ 路, 说: '不能小于 ' + schema.minimum + '，其实是 ' + 值 })
    }
    if (typeof schema.maximum === 'number' && 值 > schema.maximum) {
      毛病们.push({ 路, 说: '不能大于 ' + schema.maximum + '，其实是 ' + 值 })
    }
  }

  // 字符串
  if (typeof 值 === 'string') {
    if (typeof schema.minLength === 'number' && 值.length < schema.minLength) {
      毛病们.push({ 路, 说: '至少要 ' + schema.minLength + ' 个字，其实是 ' + 值.length + ' 个' })
    }
    if (typeof schema.maxLength === 'number' && 值.length > schema.maxLength) {
      毛病们.push({ 路, 说: '最多 ' + schema.maxLength + ' 个字，其实是 ' + 值.length + ' 个' })
    }
    if (typeof schema.pattern === 'string') {
      let 正 = null
      try { 正 = new RegExp(schema.pattern) } catch { 正 = null }
      if (正 === null) 毛病们.push({ 路, 说: '不会验这个正则：' + schema.pattern })
      else if (!正.test(值)) 毛病们.push({ 路, 说: '不符合要求的形状（正则 ' + schema.pattern + '）' })
    }
  }

  // 值是 null 且 type 允许 null：里面的结构就别看了
  const 允许空 = 值 === null && (Array.isArray(schema.type) ? schema.type.includes('null') : false)
  if (允许空) return

  // 对象
  if (值 !== null && typeof 值 === 'object' && !Array.isArray(值)) {
    const 必 = Array.isArray(schema.required) ? schema.required : []
    for (const 名 of 必) {
      if (!Object.prototype.hasOwnProperty.call(值, 名)) {
        毛病们.push({ 路: 路 + '.' + 名, 说: '少了这个字段' })
      }
    }
    const 性质 = (schema.properties && typeof schema.properties === 'object') ? schema.properties : {}
    for (const 名 of Object.keys(性质)) {
      if (!Object.prototype.hasOwnProperty.call(值, 名)) continue
      走(值[名], 性质[名], 路 + '.' + 名, 毛病们)
    }
    if (schema.additionalProperties === false) {
      for (const 名 of Object.keys(值)) {
        if (!Object.prototype.hasOwnProperty.call(性质, 名)) {
          毛病们.push({ 路: 路 + '.' + 名, 说: '多出来的字段（契约里没有它）' })
        }
      }
    }
  }

  // 数组
  if (Array.isArray(值) && schema.items && typeof schema.items === 'object') {
    for (let i = 0; i < 值.length; i += 1) {
      走(值[i], schema.items, 路 + '[' + i + ']', 毛病们)
    }
  }
}

/** 值长什么样（报错时给人看）。 */
function 看(值) {
  if (值 === null) return 'null'
  if (Array.isArray(值)) return '一个数组'
  if (typeof 值 === 'object') return '一个对象'
  if (typeof 值 === 'string') return '「' + 值 + '」'
  return String(值)
}

/** 毛病们讲人话（一行一条）。 */
export function 讲毛病(结果) {
  if (!结果 || 结果.过) return ''
  return (结果.毛病们 ?? []).map((m) => m.路 + '：' + m.说).join('；')
}
