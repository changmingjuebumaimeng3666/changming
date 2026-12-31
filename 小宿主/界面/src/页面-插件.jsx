import { useState } from 'react'
// 插件页（2026-12-13 按定调稿「素面」重画）。
// 定调稿原话：「结构靠留白和发丝线承载，不靠框。」
// 原来这页是八张白卡片堆着，现在一块一块，块间一条发丝线，块头小而淡。
// 沙箱、内核、界面插件清单、宿主服务这四份都走共享状态（2026-12-12）：
// 沙箱和内核原来在输入框、内核页各取一遍，界面插件清单更是三处各取一遍。
import { 接口 } from './接口.js'
import { 用数据 } from './状态.js'

export function 插件页({ 设框 }) {
  const { 数据: 沙箱 } = 用数据('沙箱', '/sandbox', { 保鲜: 3000 })
  const { 数据: 内核 } = 用数据('内核', '/kernel', { 保鲜: 5000 })
  const { 数据: 清单, 重取: 拉界面 } = 用数据('界面插件清单', '/ui-plugin/清单.json')
  const { 数据: 插件态, 错: 插件错, 重取: 刷 } = 用数据('宿主服务', '/plugins', { 保鲜: 5000 })
  const { 数据: 档态 } = 用数据('插件档位', '/plugin-tier', { 保鲜: 3000 })
  const { 数据: 准备 } = 用数据('机器准备', '/setup', { 保鲜: 10000 })
  const 插件档 = 档态?.档位 ?? null
  const 快照 = 档态?.快照 ?? null
  const 宿主插件们 = Array.isArray(内核?.插件们) ? 内核.插件们 : []
  const 界面插件们 = Array.isArray(清单) ? 清单 : []
  const 服务们 = 插件态?.服务们 ?? []
  const 能力们 = 插件态?.能力们 ?? []
  const [话, 设话] = useState("")

  const 拨界面插件 = async (名) => {
    try {
      await fetch(接口('/ui-plugin/toggle'), { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ 名 }) })
      await 拉界面()
    } catch (e) { 设框?.({ 标题: '没切成', 说明: String(e?.message ?? e) }) }
  }

  const 拨 = async (名, 开) => {
    try {
      const r = await fetch(接口('/plugins/toggle'), {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ 名, 开 }),
      })
      const d = await r.json()
      if (!d.ok) { 设话(d.错误 ?? "没切成"); return }
      设话("")
      await 刷()
    } catch (e) { 设话("没切成：" + e.message) }
  }

  return (
    <div className="page spage">
      <div className="sinner">
        <h1 className="pagetitle">插件</h1>

        {/* 一眼看得见的三件事 */}
        <div className="sblock">
          <div className="shead"><span className="shead-t">这台机器现在什么样</span></div>
          <div className="srow">
            <span className="srow-k">沙箱</span>
            <span className={'srow-v ' + (沙箱?.开 ? 'ok' : 'mute')}>{沙箱 === null ? '读不到' : (沙箱.开 ? '开着 · ' + (沙箱.模式 ?? '') : '关着')}</span>
          </div>
          <div className="srow">
            <span className="srow-k">外来代码档位</span>
            <span className={'srow-v ' + (插件档 === '放行' || 插件档 === '混合' ? 'warn' : (插件档 ? 'ok' : 'mute'))}>{插件档 ?? '没有外来插件'}</span>
          </div>
          <div className="srow">
            <span className="srow-k">这台机器</span>
            <span className={'srow-v ' + (准备?.齐 ? 'ok' : 'warn')}>{准备 === null ? '读不到' : (准备.齐 ? '准备好了' : '还差 ' + (准备.缺们 ?? []).length + ' 件')}</span>
          </div>
        </div>

        {/* 沙箱：跑命令走它 */}
        <div className="sblock">
          <div className="shead">
            <span className="shead-t">沙箱</span>
            <span className="shead-n">跑命令走它：写只许下面这些地方，别处拒绝</span>
          </div>
          {沙箱 === null && <div className="sdesc">（读不到）</div>}
          {沙箱 !== null && (
            <>
              <div className="srow">
                <span className="srow-k">状态</span>
                <span className={'srow-v ' + (沙箱.开 ? 'ok' : 'dim')}>{沙箱.开 ? '开着' : '关着'}</span>
              </div>
              <div className="srow">
                <span className="srow-k">模式</span>
                <span className="srow-v">{沙箱.模式}</span>
              </div>
              <div className="srow">
                <span className="srow-k">档位</span>
                <span className={'srow-v ' + (沙箱.档位?.档 === '沙箱' ? 'ok' : 'warn')}>
                  {沙箱.档位?.档 ?? '未知'}
                  {沙箱.档位?.原因 ? <span className="srow-v dim">（{沙箱.档位.原因}）</span> : null}
                </span>
              </div>
              <div className="srow">
                <span className="srow-k">工作区</span>
                <span className="srow-v code">{沙箱.工作区}</span>
              </div>
              <div className="srow">
                <span className="srow-k">额外可写</span>
                <span className="srow-v">{(沙箱.额外根 ?? []).join('、') || '（无）'}</span>
              </div>
              {(沙箱.审计 ?? []).length === 0 && <div className="shint">还没有审计记录</div>}
              {(沙箱.审计 ?? []).map((a, i) => (
                <div className="smono" key={i}>
                  {a.本地 ?? String(a.时间 ?? '').slice(11, 19)} {a.放宽 ? '放宽·' : ''}{a.模式} 退出{a.退出码} {a.耗时毫秒}ms · {String(a.命令 ?? '').slice(0, 40)}
                </div>
              ))}
            </>
          )}
        </div>

        {/* 外来代码档位：退档链 */}
        <div className="sblock">
          <div className="shead">
            <span className="shead-t">外来代码档位</span>
            <span className="shead-n">自动退档链：容器 → 受限令牌；放行档要人工指定，两档都不行就不加载</span>
          </div>
          <div className="shead" style={{ marginBottom: 'var(--sp-2)' }}>
            <span className="sdesc">这三档在这台机器上能不能用</span>
          </div>
          {快照?.探测中 === true && <div className="sdesc">正在探…（几秒后自己刷新）</div>}
          {(快照?.探们 ?? []).map((x, i) => (
            <div className="srow" key={i}>
              <span className="srow-k">{x.可用 ? '✓' : '✗'} {x.档}</span>
              <span className="srow-v dim">{x.原因}</span>
            </div>
          ))}
          {插件档 === null && (
            <div className="shint">
              链已挂着，但现在没有外来插件，所以还没有档位。
              <br />
              外来插件一挂上，这里就写它跑在哪一档、为什么退到那一档。
            </div>
          )}
          {插件档 !== null && (
            <>
              <div className="srow">
                <span className="srow-k">当前档位</span>
                <span className="srow-v code">{插件档.档位}</span>
              </div>
              <div className="srow">
                <span className="srow-k">外来插件</span>
                <span className="srow-v num">{插件档.插件数 ?? 0} 个</span>
              </div>
              <div className="sdesc">{插件档.原因 || '（没写原因）'}</div>
              {(插件档.走过 ?? []).map((x, i) => (
                <div className="smono" key={i}>
                  {x.档} → {x.结果}{x.原因 ? `（${x.原因}）` : ''}
                </div>
              ))}
            </>
          )}
        </div>

        {/* 这台机器准备好了吗 */}
        <div className="sblock">
          <div className="shead">
            <span className="shead-t">这台机器准备好了吗</span>
            <span className="shead-n">外来插件要安全地跑，得先做一次管理员引导</span>
          </div>
          {准备 === null && <div className="sdesc">（读不到）</div>}
          {准备 !== null && (
            <>
              <div className="srow">
                <span className="srow-k">状态</span>
                <span className={'srow-v ' + (准备.齐 ? 'ok' : 'warn')}>{准备.齐 ? '齐了' : ('还差 ' + (准备.缺们 ?? []).length + ' 件')}</span>
              </div>
              <div className="srow">
                <span className="srow-k">当前进程</span>
                <span className="srow-v">{准备.管理员 ? '是管理员' : '不是管理员'}</span>
              </div>
              {(准备.件们 ?? []).map((x, i) => (
                <div className="srow" key={i}>
                  <span className="srow-k">{x.好 ? '✓' : '✗'} {x.名}</span>
                  <span className="srow-v dim">{x.详情}</span>
                </div>
              ))}
              {准备.怎么修 && <div className="sdesc warn">{准备.怎么修}</div>}
            </>
          )}
        </div>

        {/* 内核服务 */}
        <div className="sblock">
          <div className="shead">
            <span className="shead-t">内核服务</span>
            <span className="shead-n">直接 import，焊死在根上，坏了影响这一轮</span>
          </div>
          {服务们.length === 0 && <div className="sdesc">（读不到）</div>}
          {服务们.map((s) => (
            <div className="srow" key={s.名}>
              <span className={'dot' + (s.好了 ? ' on' : '')} />
              <span className="srow-v code">{s.名}</span>
              <span className="sp" style={{ flex: 1 }} />
              <span className={'srow-v ' + (s.好了 ? 'ok' : 'warn')}>{s.好了 ? '在' : (s.错误 ?? '没起来')}</span>
            </div>
          ))}
        </div>

        {/* 宿主插件 */}
        <div className="sblock">
          <div className="shead">
            <span className="shead-t">宿主插件</span>
            <span className="shead-n">挂 Cordis，单挂单卸；挂了只丢这一样</span>
          </div>
          {(宿主插件们 ?? []).length === 0 && <div className="sdesc">（没有挂宿主插件）</div>}
          {(宿主插件们 ?? []).map((x) => (
            <div className="sitem" key={x.名}>
              <div className="sitem-h">
                <span className="code">{x.名}</span>
                <span className="sp" />
                {/* 默认关、没开的插件（2026-12-13）：也得让人看见它在、为什么没开、怎么开。 */}
                <span className={'t ' + (x.未启用 === true ? '' : (x.来源 === 'self' ? 'ok' : 'err'))}>
                  {x.未启用 === true ? '默认关·没开' : (x.来源 === 'self' ? '已挂（自己的）' : '已挂（外来的）')}
                </span>
              </div>
              <div className="sitem-d">
                {x.未启用 === true
                  ? '默认关：' + (x.怎么开 ?? '要开就在插件目录里放一个 本地配置.json')
                  : (x.来源 === 'self' ? '自己的' : (x.来源 === 'external' ? '外来的' : '没登记来源'))
                }
                {x.未启用 === true ? '' : (
                  <>
                    {' · '}
                    {x.隔离 ?? (x.来源 === 'self' ? '主进程' : '独立进程')}
                    {(x.能力 ?? []).length > 0 ? ' · 能 ' + x.能力.join('、') : ''}
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* 界面插件 */}
        <div className="sblock">
          <div className="shead">
            <span className="shead-t">界面插件</span>
            <span className="shead-n">浏览器侧，按清单加载；关掉就没了</span>
          </div>
          {(界面插件们 ?? []).length === 0 && <div className="sdesc">（还没有登记界面插件）</div>}
          {(界面插件们 ?? []).map((x) => (
            <div className="srow" key={x.名}>
              <span className="srow-v code" style={{ width: 132, flex: 'none' }}>{x.名}</span>
              <span className="srow-v dim">{x.说明 ?? x.文件}</span>
              <span className="sp" style={{ flex: 1 }} />
              <button className={'stoggle' + (x.启用 ? ' on' : '')} onClick={() => 拨界面插件(x.名, !x.启用)}>
                {x.启用 ? '开' : '关'}
              </button>
            </div>
          ))}
        </div>

        {/* 内置能力 */}
        <div className="sblock">
          <div className="shead">
            <span className="shead-t">内置能力</span>
            <span className="shead-n">直接 import 进内核，可开关</span>
          </div>
          {能力们.length === 0 && <div className="sdesc">（还没有登记的）</div>}
          {能力们.map((c) => (
            <div className="srow" key={c.名}>
              <span className="srow-v code" style={{ width: 132, flex: 'none' }}>{c.名}</span>
              <span className="srow-v dim">
                {c.说明}
                {c.出错 > 0 && <span className="srow-v warn">　出错 {c.出错} 次，最后：{String(c.最后错 ?? "").slice(0, 40)}</span>}
              </span>
              <span className="sp" style={{ flex: 1 }} />
              <button className={'stoggle' + (c.开 ? ' on' : '')} onClick={() => 拨(c.名, !c.开)}>
                {c.开 ? '开' : '关'}
              </button>
            </div>
          ))}
        </div>

        {(话 !== "" || 插件态?.ok === false || 插件错) && (
          <div className="sblock">
            <div className="sdesc warn">
              {话 !== "" ? 话 : (插件态?.ok === false ? (插件态.错误 ?? "读不到") : "读不到：" + String(插件错?.message ?? 插件错))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
