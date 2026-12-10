// DeepSeek 适配器（2026-12-03 从 server.js 的调模型里抽出来）
//
// 它只管两件事：
//   一、把内核的「我要什么」翻成这家的请求体（思考开关、推理档、流式、用量）；
//   二、把这家的流增量翻成内核认的三样：思考、正文、工具增量。
// 内核从此不认 reasoning_content 这种字段名，也不认 thinking 这个参数。

export const 能力 = {
  支持思考: true,
  回传思考: true,
  字段名: 'reasoning_content',
}

/**
 * 拼请求体。
 * @param {{ 模型:string, 历史:any[], 工具?:any[], 字数:number, 想思考:boolean }} 要
 */
export function 拼请求({ 模型, 历史, 工具, 字数, 想思考 }) {
  const body = {
    model: 模型,
    messages: 历史,
    stream: true,
    max_tokens: 字数,
    // 要接口在流末尾把用量给回来（含缓存命中数）
    stream_options: { include_usage: true },
  }
  if (Array.isArray(工具) && 工具.length > 0) body.tools = 工具
  // 思考必须显式写（2026-12-03 实测）：只传 reasoning_effort 不够，
  // 带工具、上下文一长，模型就不给 reasoning_content；显式 enabled 才有。
  if (想思考 === true) {
    body.thinking = { type: 'enabled' }
    body.reasoning_effort = 'high'
  } else {
    body.thinking = { type: 'disabled' }
  }
  return body
}

/** 读一个 delta，翻成内核认的三样。 */
export function 读增量(delta) {
  const 思考 = typeof delta?.reasoning_content === 'string' ? delta.reasoning_content : ''
  const 正文 = typeof delta?.content === 'string' ? delta.content : ''
  const 工具们 = Array.isArray(delta?.tool_calls) ? delta.tool_calls : null
  return { 思考, 正文, 工具们 }
}

/** 把上一轮助手的思考塞回请求（官方要求：带 tools 时必须回传）。 */
export function 回传思考(消息, 思考文本) {
  if (typeof 思考文本 === 'string' && 思考文本 !== '') 消息.reasoning_content = 思考文本
  return 消息
}
