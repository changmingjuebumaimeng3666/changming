// 宿主 · 请求（2026-12-04 从 server.js 抽出来）
// 只干一件事：把一个请求体读成对象。坏 JSON 直接抛，由调用方决定怎么回。
export function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (c) => chunks.push(c))
    req.on('end', () => {
      try {
        resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}'))
      } catch (error) {
        reject(error)
      }
    })
    req.on('error', reject)
  })
}
