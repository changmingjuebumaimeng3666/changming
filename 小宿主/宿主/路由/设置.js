// 宿主 · 路由 · 设置（2026-12-04）
// 读写配置、模型接口、模型接口凭证。只碰文件，不碰对话与账本。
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
    res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
    res.end(JSON.stringify({ models: 取模型们(), default: 取默认模型() }))
  })

  表.登记('/model/set', async (req, res) => {
    try {
      const b = await readBody(req)
      const 名 = String(b?.名 ?? '').trim()
      const 表们 = 读模型配置(ROOT)
      if (取模型们().includes(名)) {
        // 2026-12-24：换模型 = 改顶上的「当前用哪个」，接口的默认模型不动
        // （动了就换不回去——旧名字会从模型清单里消失）。
        writeConfig({ model: 名 })
        设默认模型(名)
      } else {
        if (!表们.接口们.some((x) => x.名 === 名)) throw new Error('没有这个接口或模型：' + 名)
        写模型配置(ROOT, { ...表们, 默认: 名 })
        const 新模型 = String(表们.接口们.find((x) => x.名 === 名)?.模型 ?? 名)
        writeConfig({ model: 新模型 })
        设默认模型(新模型)
      }
      res.writeHead(200, { 'content-type': 'application/json; charset=utf-8' })
      res.end(JSON.stringify({ ok: true, 默认: 名 }))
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
