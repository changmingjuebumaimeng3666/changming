// 宿主 · 路由 · 设置（2026-12-04）
// 读写配置、模型接口、模型接口凭证。只碰文件，不碰对话与账本。
// 2026-12-24：选模型 = 换接口（地址、钥匙、适配器一起跟着走），所以要用到换默认接口。
import { 换默认接口, 拉模型们, 找接口有模型 } from '../../../程序/核心/模型配置.js'

export function 注册设置(表, 依赖) {
  const { readConfig, writeConfig, readBody, ROOT, 读模型配置, 写模型配置, 取模型们, 取默认模型, 设默认模型, 取根 } = 依赖

  表.登记('/config', async (req, res) => {
    if (req.method === 'POST') {
      try {
        const body = await readBody(req)
        const saved = writeConfig(body)
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify(saved))
      } catch (error) {
        res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ error: String(error?.message ?? error) }))
      }
      return
    }
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify(readConfig()))
  })

  表.登记('/models', async (req, res) => {
    const 表们 = 读模型配置(ROOT)
    const 接口们 = 表们.接口们 ?? []
    // 归属：模型名 → 接口名。界面上要显示「这个模型走哪条接口」，
    // 选中它就换到那条接口去（2026-12-24）。
    const 归属 = {}
    const 们 = [...取模型们()]
    for (const x of 接口们) {
      const m = String(x?.模型 ?? '')
      if (m !== '' && 归属[m] === undefined) 归属[m] = String(x?.名 ?? '')
    }
    // 再问每条接口自己有哪些模型（2026-12-24）：真名单在服务商那儿。
    // 以前靠一张写死的表（deepseek-flash / deepseek-v4-pro）——它只是碰巧对上了
    // DeepSeek，换个服务商就成假选项。现在直接问，问不到就少几个，不装样子。
    const 拉来们 = await Promise.all(接口们.map((x) => 拉模型们(x)))
    接口们.forEach((x, i) => {
      for (const m of (拉来们[i] ?? [])) {
        if (!们.includes(m)) 们.push(m)
        if (归属[m] === undefined) 归属[m] = String(x?.名 ?? '')
      }
    })
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ models: 们, default: 取默认模型(), 归属, 接口: 表们.默认 ?? '' }))
  })

  表.登记('/model/set', async (req, res) => {
    try {
      const b = await readBody(req)
      const 名 = String(b?.名 ?? '').trim()
      const 表们 = 读模型配置(ROOT)
      const 接口们 = 表们.接口们 ?? []
      // 先按接口名找，再按模型名找（界面上选的是模型）；
      // 清单里没有的，问各条接口自己有没有（真名单在服务商那儿，2026-12-24）。
      const 条 = await 找接口有模型(接口们, 名)
      if (条) {
        // 2026-12-24：选哪个模型，就换到拥有它的那条接口——地址、钥匙、适配器
        // 一起跟着走。不然拿旧家的钥匙去调新家，必然失败。
        const 条名 = String(条.名 ?? '')
        if (String(表们.默认 ?? '') !== 条名) {
          const 换 = 换默认接口(ROOT, 条名)
          if (!换.ok) throw new Error(换.说明)
        }
        // 选的是「接口名」就用它自己的默认模型；选的是「具体模型名」就用那个模型
        // （比如 DeepSeek 有 deepseek-flash 和 deepseek-v4-pro 两个，接口的默认模型
        //  只有一个，用户选另一个时要保住他选的那个）。
        const 新模型 = 名 === String(条.名 ?? '') ? (String(条.模型 ?? '') || 名) : 名
        if (新模型 !== '') {
          writeConfig({ model: 新模型 })
          设默认模型(新模型)
        }
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: true, 默认: 新模型 !== '' ? 新模型 : 名, 模型: 新模型, 接口: 条名 }))
        return
      }
      // 清单里没有这条模型（手动写进顶上的）：只改模型名，接口不动。
      if (取模型们().includes(名)) {
        writeConfig({ model: 名 })
        设默认模型(名)
        res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
        res.end(JSON.stringify({ ok: true, 默认: 名, 模型: 名, 接口: '' }))
        return
      }
      throw new Error('没有这个接口或模型：' + 名)
    } catch (e) {
      res.writeHead(400, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })

  表.登记('/modelcfg', async (req, res) => {
    try {
      const 根 = 取根()
      const 看 = 根?.models?.给页面看 ? 根.models.给页面看() : { 接口们: [], 默认: '', 用途: {} }
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, ...看, 用途们: ['主对话', '判模型', '摘要'] }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })

  表.登记('/modelcfg/save', async (req, res) => {
    try {
      const body = await readBody(req).catch(() => ({}))
      const 根 = 取根()
      const 旧 = 根?.models?.读 ? 根.models.读() : { 接口们: [], 默认: '', 用途: {} }
      const 旧表 = new Map((旧.接口们 ?? []).map((x) => [x.名, x]))
      const 接口们 = (Array.isArray(body?.接口们) ? body.接口们 : []).map((x) => {
        const 原名 = String(x?.名 ?? '').trim()
        const 原 = 旧表.get(原名)
        const 给 = String(x?.钥匙 ?? '')
        const 新地址 = String(x?.地址 ?? '').trim()
        // 2026-12-11（第三方审计 P1-1）：改了地址却把钥匙留空，会沿用旧钥匙——
        // 等于把真钥匙发到别人家。改地址必须重填钥匙。
        if (给 === '' && 原 && 新地址 !== '' && 新地址 !== String(原?.地址 ?? '')) {
          throw new Error('「' + 原名 + '」改了接口地址，必须重新填一次钥匙（不然旧钥匙会发到新地址）')
        }
        return {
          名: 原名,
          地址: 新地址,
          模型: String(x?.模型 ?? '').trim(),
          // 适配器（2026-12-24）：这条接口用哪一档请求格式。界面上没这项就用原来那条的。
          适配器: Object.prototype.hasOwnProperty.call(x ?? {}, '适配器')
            ? String(x?.适配器 ?? '').trim()
            : String(原?.适配器 ?? '').trim(),
          钥匙: 给 !== '' ? 给 : (原?.钥匙 ?? ''),
        }
      }).filter((x) => x.名 !== '')
      const 配置 = {
        接口们,
        默认: String(body?.默认 ?? 接口们[0]?.名 ?? ''),
        用途: body?.用途 && typeof body.用途 === 'object' ? body.用途 : {},
      }
      const 成 = 根?.models?.写 ? 根.models.写(配置) : false
      // 2026-12-24：改的是「默认接口的模型名」→「当前用哪个」也得跟着改，
      // 否则设置页看着改了，对话还在用老的那个。
      if (成) {
        const 默认名 = String(配置.默认 ?? '')
        const 新模型 = String((配置.接口们 ?? []).find((x) => String(x?.名 ?? '') === 默认名)?.模型 ?? '')
        const 旧模型 = String(旧表.get(默认名)?.模型 ?? '')
        if (新模型 !== '' && 新模型 !== 旧模型) writeConfig({ model: 新模型 })
      }
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: 成, 说明: 成 ? '存好了' : '没存上' }))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 错误: String(e?.message ?? e) }))
    }
  })

  表.登记('/modelcfg/test', async (req, res) => {
    try {
      const body = await readBody(req).catch(() => ({}))
      const 根 = 取根()
      const 旧 = 根?.models?.读 ? 根.models.读() : { 接口们: [] }
      const 名 = String(body?.名 ?? '')
      const 原 = (旧.接口们 ?? []).find((x) => x.名 === 名) ?? {}
      const 给 = String(body?.钥匙 ?? '')
      const 接口 = {
        名,
        地址: String(body?.地址 ?? 原.地址 ?? ''),
        模型: String(body?.模型 ?? 原.模型 ?? ''),
        钥匙: 给 !== '' ? 给 : (原.钥匙 ?? ''),
      }
      const r = await (根?.models?.测 ? 根.models.测(接口) : Promise.resolve({ ok: false, 说明: '服务没挂上' }))
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify(r))
    } catch (e) {
      res.writeHead(500, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: false, 说明: String(e?.message ?? e) }))
    }
  })
}
