// 兼容适配器工厂（2026-12-03）
//
// 市面上大多数模型走 OpenAI 格式：messages + tools + stream。
// 差别集中在三处，所以做成「预设」而不是三份代码：
//   一、思考怎么开：DeepSeek 要 thinking:{type:enabled}，OpenAI 只认 reasoning_effort，
//       有的家干脆没有思考；
//   二、思考字段叫什么：DeepSeek 是 reasoning_content，OpenAI 是 reasoning；
//   三、工具增量是不是流式分片。
//
// 用法：造兼容适配器({ 名, 思考方式, 思考字段 })

export function 造兼容适配器({ 名, 思考方式 = '无', 思考字段 = 'reasoning_content', 输出字段 = 'max_tokens' }) {
  const 能力 = {
    名,
    支持思考: 思考方式 !== '无',
    // 回传思考（2026-12-24）：思考要原样带回下一轮，模型才接得上自己的推理链。
    // deepseek 系（deepseek / minimax）都要回；openai 系不回。
    回传思考: 思考方式 === 'deepseek' || 思考方式 === 'minimax',
    // 关不掉思考的（minimax 的新模型）：发 disabled 会被拒（400），只能不发。
    关不掉思考: 思考方式 === 'minimax',
    思考字段,
    输出字段,
  }

  function 拼请求({ 模型, 历史, 工具, 字数, 想思考 }) {
    const body = {
      model: 模型,
      messages: 历史,
      stream: true,
      [输出字段]: 字数,
      stream_options: { include_usage: true },
    }
    if (Array.isArray(工具) && 工具.length > 0) body.tools = 工具

    if (想思考 === true && 思考方式 !== '无') {
      if (思考方式 === 'deepseek') {
        // 实测：只给 reasoning_effort 不够，必须显式 enabled，否则带工具的长上下文不给思考
        body.thinking = { type: 'enabled' }
        body.reasoning_effort = 'high'
      } else if (思考方式 === 'effort') {
        body.reasoning_effort = 'high'
      } else if (思考方式 === 'minimax') {
        // MiniMax（2026-12-24）：思考是自适应的——要开就 adaptive，
        // 想关只能降 effort，发 disabled / effort:none 会直接 400。
        body.thinking = { type: 'adaptive' }
        body.reasoning_effort = 'high'
      }
    } else if (思考方式 === 'deepseek') {
      body.thinking = { type: 'disabled' }
    }
    // minimax 关不掉思考：想思考=false 时也不发任何开关字段，它自己会思考。
    return body
  }

  function 读增量(delta) {
    const 思考 = typeof delta?.[思考字段] === 'string' ? delta[思考字段] : ''
    const 正文 = typeof delta?.content === 'string' ? delta.content : ''
    const 工具们 = Array.isArray(delta?.tool_calls) ? delta.tool_calls : null
    return { 思考, 正文, 工具们 }
  }

  function 回传思考(消息, 思考文本) {
    if (能力.回传思考 && typeof 思考文本 === 'string' && 思考文本 !== '') {
      消息[思考字段] = 思考文本
    }
    return 消息
  }

  return { 能力, 拼请求, 读增量, 回传思考 }
}
