$ErrorActionPreference = 'Stop'
$logDir = 'D:\deepseek工作区\代谢\手术日志'
New-Item -ItemType Directory -Force -Path $logDir | Out-Null
$log = Join-Path $logDir ((Get-Date -Format 'yyyyMMdd-HHmmss') + '-修分组.log')

function Say([string]$m) {
  $line = '[{0}] {1}' -f (Get-Date -Format 'HH:mm:ss'), $m
  Write-Host $line
  Add-Content -Path $log -Value $line -Encoding UTF8
}

$exe    = 'D:\DSH-023\DeepSeek Harness.exe'
$wsFile = 'C:\Users\孙逸涛\.dsh\storages\workspace.json'
$target = 'session-ffb05775-bdad-4eb9-9951-e21f8fda60df'
$node   = 'D:\nodejs\node.exe'

Say '=== 修分组开始 ==='

# 1) 等程序完全退出
$deadline = (Get-Date).AddMinutes(10)
while ((Get-Process -Name 'DeepSeek Harness' -ErrorAction SilentlyContinue) -and (Get-Date) -lt $deadline) {
  Say '程序还在运行，请从托盘彻底退出…'
  Start-Sleep -Seconds 5
}
if (Get-Process -Name 'DeepSeek Harness' -ErrorAction SilentlyContinue) {
  Say '等太久，程序还开着，停手。'
  Read-Host '按回车关闭'; exit 1
}
Say '程序已退出。'

# 2) 备份
$stamp = Get-Date -Format 'yyyyMMdd-HHmmss'
Copy-Item $wsFile ($wsFile + '.bak-' + $stamp) -Force
Say ('备份：{0}.bak-{1}' -f $wsFile, $stamp)

# 3) 用 node 修：把目标会话 id 放进有内容的那一组（ids 最多的工作区）最前面
$js = @'
const fs = require('fs');
const p = process.argv[2], id = process.argv[3];
const raw = fs.readFileSync(p, 'utf8');
const j = JSON.parse(raw);
const t = j.tables || j;
const container = t.workspaces;
const list = Array.isArray(container) ? container : (container.rows || Object.values(container));
const getIds = (w) => (w.data && w.data.sessionIds) || w.sessionIds || [];
let best = null, bestLen = -1;
for (const w of list) { const n = getIds(w).length; if (n > bestLen) { bestLen = n; best = w; } }
if (!best) { console.log(JSON.stringify({ ok: false, why: 'no workspace' })); process.exit(1); }
const ids = getIds(best).filter((x) => x !== id);
ids.unshift(id);
if (best.data) best.data.sessionIds = ids; else best.sessionIds = ids;
fs.writeFileSync(p, JSON.stringify(j, null, 2), 'utf8');
console.log(JSON.stringify({ ok: true, count: ids.length, head: ids.slice(0, 3) }));
'@
$jsPath = 'D:\deepseek工作区\_tmp\fixws-write.cjs'
Set-Content -Path $jsPath -Value $js -Encoding UTF8
$out = & $node $jsPath $wsFile $target 2>&1 | Out-String
Add-Content -Path $log -Value $out -Encoding UTF8
Say ('写入结果：' + $out.Trim())

# 4) 启动程序
if (Test-Path $exe) { Start-Process $exe; Say '已启动。' }
Say '=== 完事 ==='
Read-Host '按回车关闭'
