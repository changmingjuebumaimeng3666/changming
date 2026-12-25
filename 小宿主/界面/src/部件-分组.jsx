// 工具组（2026-12-24）：一组同名工具，一行组头。
//
// 为什么单独一张：一轮下来几十个单行工具卡铺满屏，看着就是一长串噪音。
// 连续的同名工具合成一组，组头给一句人话概括（「读了 3 个文件」），
// 点开才看里面每张卡——展开后是几条能扫的轨，不是一堵墙。
import { memo, useRef } from 'react'
import { ChevronRight, ChevronDown } from 'lucide-react'
import { 工具块 } from './部件.jsx'
import { use折叠卡 } from './折叠卡.js'

/** 一组工具：组头一行（状态点 + 人话概括 + 参数摘要 + 次数），点开看里面每张卡。 */
export const 工具组块 = memo(function 工具组块({ 组, 开预览, 开审查, 全量 = false }) {
  // 跑过就一直开着（2026-12-24）：跑着的时候自动展开——
  // 命令的实时进展就在里面那几张卡的摘要行上，不展开就等于没这功能。
  // 跑完也别自己合上：合上了就看不到结果了。
  const 跑过 = useRef(false)
  if (组.态 === '跑着') 跑过.current = true
  const { 开, 切换 } = use折叠卡(跑过.current, 全量)
  const 态 = 组.态
  const 记号 = 态 === '跑着' ? '◌' : 态 === '失败' ? '✗' : '✓'
  return (
    <details className={'pg ' + (态 === '跑着' ? 'run' : 态 === '失败' ? 'bad' : 'done')} open={开}>
      <summary onClick={切换}>
        {开 ? <ChevronDown size={12} className="foldcaret" /> : <ChevronRight size={12} className="foldcaret" />}
        <span className="pg-st">{记号}</span>
        <span className="pg-ti">{组.标题}</span>
        {开 ? null : <span className="foldms num">{组.副题}</span>}
        <span className="fl-size">{组.数 + ' 次'}</span>
      </summary>
      <div className="pg-body">
        {组.块们.map((p, i) => <工具块 key={i} 件={p} 开预览={开预览} 开审查={开审查} 全量={全量} />)}
      </div>
    </details>
  )
})