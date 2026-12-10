// 渲染 markdown（2026-12-01 抽出来，谁都能用，不用再从壳里拿）
import { marked } from 'marked'

marked.setOptions({ breaks: true, gfm: true })

export const 渲染 = (文本) => ({ __html: marked.parse(String(文本 ?? '')) })
