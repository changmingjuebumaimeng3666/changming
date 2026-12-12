// 落盘（2026-12-12）
// 写文件的三件套：写临时文件 → fsync → 改名。
// 为什么：直接 writeFileSync 写到一半崩了，会留下半截文件——账本、登记册、归档都靠
// 「要么完整、要么没有」，半截文件比没有更糟（回放时会当成坏行悄悄跳过）。
import { openSync, writeSync, fsyncSync, closeSync, renameSync, unlinkSync, existsSync } from 'node:fs'
import { 静默 } from './日志.js'

/**
 * 整份重写：先写临时文件，落盘（fsync）之后再改名盖掉原文件。
 * 中途崩了，原文件一个字节都不会少；临时文件会被清掉。
 */
export function 原子写(文件, 内容) {
  const 临时 = `${文件}.tmp-${process.pid}`
  let fd
  try {
    fd = openSync(临时, 'w')
    writeSync(fd, String(内容), 0, 'utf8')
    fsyncSync(fd)
    closeSync(fd)
    fd = undefined
    renameSync(临时, 文件)
  } catch (e) {
    if (fd !== undefined) { try { closeSync(fd) } catch (x) { 静默(x, '落盘') } }
    try { if (existsSync(临时)) unlinkSync(临时) } catch (x) { 静默(x, '落盘') }
    throw e
  }
}

/**
 * 只追加：写完 fsync。文件打不开、写不进去照旧抛错——不许闷声吞。
 */
export function 追加并落盘(文件, 内容) {
  const fd = openSync(文件, 'a')
  try {
    writeSync(fd, String(内容), 0, 'utf8')
    fsyncSync(fd)
  } finally {
    closeSync(fd)
  }
}
