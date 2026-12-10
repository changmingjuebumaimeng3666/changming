# engine.js 搬家分类（2026-11-29）

> 九十来个顶层声明，先分三堆：**必搬**（跟宿主无关的核心逻辑）、**要改**（逻辑留着，接口要换）、**不要**（DSH 专用，搬过去直接删）。
> 分完再决定拆不拆文件——先把不搬的剔掉，文件自己会瘦。

## 一、不要（DSH 专用，搬过去直接删）

这些是给 DSH 擦屁股的，搬到我们自己的宿主里没有对应物：

| 声明 | 行 | 为什么不要 |
|---|---|---|
| `STOCK_COMPACTION` / `STOCK_COMMAND` / `GATE_SERVICE` | 47-50 | DSH 内置压缩服务的名字，我们要关它才用得上 |
| `countStock` / `disableStock` | 1299 / 1310 | 数 DSH 有几个内置压缩、把它停掉——新宿主压根没有 |
| `probeTools` / `probeMeter` | 1329 / 1350 | 探 DSH 的 tokenMeter 和工具表 |
| `prunerSpecifiers` / `ensurePruner` / `pruneLongToolResults` | 1906 / 1941 / 1966 | 装 DSH 的 tool-result-pruner 插件；这块能力我们自己写进内核 |
| `recallGate` / `lastUserText` | 212 / 227 | 召回前置闸，挂在 DSH 事件上 |
| `extractBeforeCompact` | 245 | 正则抽四类（决定/偏好/承诺/线头）——已判定是噪声，本就没用了 |
| `deriveCard` | 185 | 从摘要派生骨架卡——骨架卡已删 |
| 四个工具的 `ctx.tools.register` 外壳 | — | 换成我们自己宿主的工具接口 |

粗算：**两百多行是纯 DSH 胶水，搬过去一行都不用。**

## 二、要改（逻辑留着，接口换掉）

| 声明 | 行 | 换什么 |
|---|---|---|
| `apply` | 595 | 主入口：`ctx.on(...)` 事件钩子 → 换成宿主自己的钩子 |
| `step` | 1377 | 主流程：`session.append` / `surfaceOp` / `tokenMeter` → 换原生会话 |
| `summarizeTool` / `timelineTool` / `tagTool` / `compactTool` | 741-1136 | 工具注册从 `ctx.tools` 换掉；内部逻辑基本不动 |
| `tagNewArchived` | 1004 | 归档后打标，读 `session` 的 seq → 换原生 |
| `buildCatalog` | 1074 | 目录：读 session 表层 → 换原生 |
| `pickRange` / `applyManualLock` | 1688 / 1806 | 挑段：读表层、算 token → 换原生 + 自己的计价 |
| `resolveWindow` | 1647 | 解析窗口边界：读 session → 换原生 |
| `surfaceBalance` / `tailBalanced` | 1872 / 1897 | 表层平衡校验（工具对不能被切开）→ 逻辑留，接口换 |
| `readPins` / `maybeNudge` | 2012 / 1988 | 读钉、催一催：挂在 DSH 事件上 |

## 三、必搬（跟宿主无关，原样搬）

这些是纯逻辑，输入输出都是普通对象，改了宿主要能用：

| 声明 | 行 | 干什么 |
|---|---|---|
| `summaryDir` / `summaryStateFile` / `summaryRegistryFile` | 100-106 | 摘要文件的路径（已换成路径常量） |
| `readSummaryState` / `writeSummaryState` / `clearSummaryState` | 108-124 | 摘要待压状态读写 |
| `readSummaryRegistry` / `writeSummaryRegistry` | 160 / 169 | 摘要块注册读写 |
| `layerOf` / `weekKeyOf` / `mergeBodies` / `pointerBody` | 133-155 | 折叠分级：层、周键、合并正文、指针正文 |
| `foldSummaries` | 318 | **折叠核心** |
| `contentTextOf` / `isInjectedText` | 177 / 201 | 从事件取文字、判断是不是注入 |
| `deterministicSummary` | 272 | 没模型时的兜底摘要 |
| `firstSentence` / `summaryShortLine` | 304 / 464 | 摘一句、摘要短行 |
| `buildSample` / `summarizeWithModel` | 1529 / 1551 | 取样、调模型写摘要 |
| `splitLines` / `splitWords` / `BLOCK_LABELS` / `matchBlock` | 1616-1637 | 摘要块解析（切行切词、认块标签） |
| `hashOf` / `readTagMap` / `writeTagMap` | 858-878 | 标签哈希、读写 |
| `resolveEngineConfig` / `readSwitches` | 469 / 547 | 配置与开关（要改路径来源） |
| `sessionOf` | 853 | 取 session（要换成原生） |

## 四、下一步

1. 先把「不要」那一堆在副本里删掉——文件立刻瘦两百多行。
2. 再按「必搬 / 要改」把文件拆成三块：`摘要与折叠.js`、`挑段与压缩.js`、`引擎入口.js`。
3. 拆的时候只挪不改，每挪一块跑一次语法检查。
