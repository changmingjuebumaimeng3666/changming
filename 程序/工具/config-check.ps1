# config-check.ps1 —— DSH 配置体检（只读，一个文件都不改）
# 用法：双击 config-check.cmd；或右键「使用 PowerShell 运行」。
# 查四件事：文件在不在、有没有 BOM、package.json 能不能读、cordis.patch.yml 能不能解析（重复键就是今晚崩的那个病）。

$ErrorActionPreference = 'Continue'

$prof = Join-Path $env:USERPROFILE '.dsh\profiles\desktop'
$yml  = Join-Path $prof 'cordis.patch.yml'
$cordisRoot = Join-Path $prof 'cordis.yml'
$pkg  = Join-Path $prof 'package.json'
$logDir = Join-Path $env:APPDATA '@deepseek-ai\dsh-desktop\logs'

$problems = New-Object System.Collections.Generic.List[string]

function Line($text, $color = 'Gray') { Write-Host $text -ForegroundColor $color }
function Ok($text)   { Write-Host "  [OK]   $text" -ForegroundColor Green }
function Bad($text)  { Write-Host "  [!!]   $text" -ForegroundColor Red }
function Warn($text) { Write-Host "  [··]   $text" -ForegroundColor Yellow }

Write-Host ''
Line ('=' * 62) 'DarkCyan'
Line (" DSH 配置体检   " + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss')) 'Cyan'
Line ('=' * 62) 'DarkCyan'

# ---------- 1. 文件在不在 ----------
Line '1/5  文件' 'White'
foreach ($f in @($yml, $cordisRoot, $pkg)) {
    if (Test-Path $f) {
        $it = Get-Item $f
        Ok ("{0}  {1} 字节  改于 {2}" -f (Split-Path $f -Leaf), $it.Length, $it.LastWriteTime.ToString('MM-dd HH:mm'))
    } else {
        Bad ("缺文件：" + $f)
        $problems.Add("缺文件 $f")
    }
}

# ---------- 2. BOM ----------
Line '2/5  BOM（开头三个字节是不是 EF BB BF）' 'White'
foreach ($f in @($yml, $cordisRoot, $pkg)) {
    if (-not (Test-Path $f)) { continue }
    $head = [System.IO.File]::ReadAllBytes($f)
    if ($head.Length -ge 3 -and $head[0] -eq 0xEF -and $head[1] -eq 0xBB -and $head[2] -eq 0xBF) {
        Bad ((Split-Path $f -Leaf) + " 带 BOM —— 会让程序读不懂，用桌面 BOM自检.cmd 去掉")
        $problems.Add((Split-Path $f -Leaf) + ' 带 BOM')
    } else {
        Ok ((Split-Path $f -Leaf) + ' 没有 BOM')
    }
}

# ---------- 3. package.json ----------
Line '3/5  package.json（插件清单）' 'White'
$bundles = @()
if (Test-Path $pkg) {
    try {
        $j = Get-Content $pkg -Raw -Encoding utf8 | ConvertFrom-Json
        $bundles = @($j.dsh.profile.bundles)
        Ok ("能读。bundles " + $bundles.Count + " 项，deps " + @($j.dependencies.PSObject.Properties.Name).Count + " 项")
        if ($bundles -contains 'billion-context') { Ok '压缩插件 billion-context 在 bundles 里' }
        else { Bad 'billion-context 不在 bundles 里 —— 上下文压缩会是关的（今晚爆窗口就是这个）'; $problems.Add('billion-context 未挂载') }
    } catch {
        Bad ("读不了：" + $_.Exception.Message)
        $problems.Add('package.json 解析失败')
    }
}

# ---------- 4. cordis.patch.yml ----------
Line '4/5  cordis.patch.yml（插件条目 + 配置）' 'White'
$node = $null
$rt = Join-Path $env:USERPROFILE '.dsh\dsh-runtimes'
if (Test-Path $rt) {
    $node = Get-ChildItem $rt -Directory -ErrorAction SilentlyContinue |
            ForEach-Object { Join-Path $_.FullName 'dependencies\node\bin\node.exe' } |
            Where-Object { Test-Path $_ } | Select-Object -First 1
}
if (-not $node) {
    $cmdNode = Get-Command node -ErrorAction SilentlyContinue
    if ($cmdNode) { $node = $cmdNode.Source }
}

if (Test-Path $yml) {
    if ($node) {
        $probe = Join-Path $env:TEMP ('dsh-yml-probe-' + [guid]::NewGuid().ToString('N') + '.mjs')
        $pkgUrl = 'file:///' + ($pkg -replace '\\', '/')
        $js = @'
import fs from 'node:fs';
import { createRequire } from 'node:module';
const [pkgUrl, ymlPath] = process.argv.slice(2);
let yaml;
try {
  yaml = createRequire(pkgUrl)('js-yaml');
} catch (e) {
  console.log(JSON.stringify({ status: 'no-parser', detail: String(e.message) }));
  process.exit(0);
}
try {
  const doc = yaml.load(fs.readFileSync(ymlPath, 'utf8'));
  const entries = Array.isArray(doc) ? doc : [];
  const ids = entries.map((x) => (x && x.id) || '?');
  console.log(JSON.stringify({ status: 'ok', entries: entries.length, ids }));
} catch (e) {
  console.log(JSON.stringify({ status: 'bad', reason: String(e.reason || e.message), line: (e.mark && e.mark.line + 1) || null }));
}
'@
        Set-Content -Path $probe -Value $js -Encoding utf8
        $raw = & $node $probe $pkgUrl $yml 2>&1 | Out-String
        Remove-Item $probe -Force -ErrorAction SilentlyContinue
        $res = $null
        try { $res = $raw.Trim() | ConvertFrom-Json } catch { }
        if ($null -eq $res) {
            Warn '校验器没跑起来（输出看不懂），请把下面这行发给我：'
            Write-Host ("        " + $raw.Trim()) -ForegroundColor DarkGray
        } elseif ($res.status -eq 'ok') {
            Ok ("能解析。共 " + $res.entries + " 条：" + ($res.ids -join '、'))
            if ($res.ids -contains 'dsh-engram') { Ok '记忆插件 dsh-engram 在' }
            else { Bad 'dsh-engram 不在条目里 —— 记忆库调不出来'; $problems.Add('dsh-engram 未挂载') }
        } elseif ($res.status -eq 'no-parser') {
            Warn '找不到 js-yaml，跳过严格校验（文件本身还在）'
        } else {
            Bad ("解析失败：第 " + $res.line + " 行 " + $res.reason)
            Bad '就是今晚那种：同一个键写了两遍。别重启软件，先找长命。'
            $problems.Add('cordis.patch.yml 解析失败（第 ' + $res.line + ' 行）')
        }
    } else {
        Warn '找不到 node，跳过严格校验'
    }
}

# ---------- 5. 关键插件 ----------
Line '5/5  关键插件' 'White'
$nm = Join-Path $prof 'node_modules'
foreach ($b in $bundles) {
    if ($b -like '@deepseek-ai/*') { continue }
    if (Test-Path (Join-Path $nm $b)) { Ok ("$b 在") }
    else { Bad ("$b 装在清单里，但 node_modules 里没有这个包"); $problems.Add("缺包 $b") }
}

# ---------- 最近一次崩溃 ----------
Line ''
if (Test-Path $logDir) {
    $last = Get-ChildItem $logDir -Filter 'crash-*.log' -ErrorAction SilentlyContinue |
            Sort-Object LastWriteTime -Descending | Select-Object -First 1
    if ($last) {
        $firstErr = Select-String -Path $last.FullName -Pattern '^Error:|^DesktopHostFatalError:' -ErrorAction SilentlyContinue |
                    Select-Object -First 1
        Line ("最近一次崩溃：" + $last.Name + "（" + $last.LastWriteTime.ToString('MM-dd HH:mm') + "）") 'DarkGray'
        if ($firstErr) { Line ("  " + $firstErr.Line.Trim()) 'DarkGray' }
    } else {
        Line '最近没有崩溃日志。' 'DarkGray'
    }
}

# ---------- 结论 ----------
Line ('=' * 62) 'DarkCyan'
if ($problems.Count -eq 0) {
    Line ' 结论：配置是干净的，可以放心重启软件。' 'Green'
    Line ('=' * 62) 'DarkCyan'
    Write-Host ''
    exit 0
} else {
    Line (" 结论：查出 " + $problems.Count + " 个问题 ——") 'Red'
    foreach ($p in $problems) { Line ("   · " + $p) 'Red' }
    Line ' 别急着重启，也别删 .dsh。把这一屏截图发给长命。' 'Yellow'
    Line ('=' * 62) 'DarkCyan'
    Write-Host ''
    exit 1
}
