# memory-selfcheck.ps1 —— 改插件前后各跑一次，三秒看红绿
# 只读，不写任何东西。
$ErrorActionPreference = 'Continue'
$ok = 0; $bad = 0
function Say([string]$state, [string]$msg) {
  if ($state -eq 'OK')   { Write-Host ("  [OK]   " + $msg) -ForegroundColor Green;  $script:ok++ }
  elseif ($state -eq 'WARN') { Write-Host ("  [WARN] " + $msg) -ForegroundColor Yellow; $script:ok++ }
  else { Write-Host ("  [BAD]  " + $msg) -ForegroundColor Red; $script:bad++ }
}

$plugin = Join-Path $env:USERPROFILE '.dsh\profiles\desktop\node_modules\@kenz1117\dsh-engram'
$idx    = Join-Path $plugin 'lib\index.js'
$cfg    = Join-Path $env:USERPROFILE '.dsh\profiles\desktop\cordis.patch.yml'
$node   = 'D:\nodejs\node.exe'
$py     = 'C:\Program Files\Python312\python.exe'

Write-Host '== 记忆插件自检 ==' -ForegroundColor Cyan

# 1 插件本体
if (-not (Test-Path $idx)) { Say 'BAD' "插件不存在：$plugin" }
else {
  $ver = (Get-Content (Join-Path $plugin 'package.json') -Raw -Encoding utf8 | ConvertFrom-Json).version
  Say 'OK' ("插件版本 " + $ver)
  $src = Get-Content $idx -Raw -Encoding utf8
  if (Test-Path (Join-Path $plugin 'node_modules\@deepseek-ai')) { Say 'BAD' '插件目录里有假模块 @deepseek-ai（假脑子），删掉它再重启' }
  else { Say 'OK' '插件目录干净，没有假模块' }
  $san = ([regex]::Matches($src, '__sanitizeTool')).Count
  if ($san -gt 0) { Say 'BAD' ("残留 __sanitizeTool " + $san + " 处（试错补丁没退干净）") } else { Say 'OK' '没有 __sanitizeTool 残留' }
  $probe = ([regex]::Matches($src, '__applyProbe')).Count
  if ($probe -gt 0) { Say 'WARN' ("还有探针 __applyProbe " + $probe + " 处（无害，可清）") } else { Say 'OK' '没有探针残留' }
  $marks = @(
    @{ n = 'RANK_POOL - index'; want = 3; label = '按分数合并' },
    @{ n = 'CJK_STOP_BIGRAMS';  want = 2; label = '丢虚词' },
    @{ n = 'featList';          want = 4; label = '覆盖率重排' }
  )
  foreach ($m in $marks) {
    $c = ([regex]::Matches($src, [regex]::Escape($m.n))).Count
    if ($c -ge $m.want) { Say 'OK' ($m.label + " 补丁在（" + $c + "）") } else { Say 'BAD' ($m.label + " 补丁缺了（" + $c + "/" + $m.want + "）") }
  }
  $sixHit = 0
  foreach ($room in @('数字房', '人物房', '规矩房', '旧账房', '手艺房')) { if ($src.Contains($room)) { $sixHit++ } }
  if ($sixHit -ge 5) { Say 'OK' '新记忆落六间房（写入规则在）' } else { Say 'BAD' '写入规则被冲回老五间了（升级插件后会这样），要重打' }
}

# 2 配置
if (-not (Test-Path $cfg)) { Say 'BAD' '找不到 cordis.patch.yml' }
else {
  $bytes = [System.IO.File]::ReadAllBytes($cfg)
  if ($bytes.Length -ge 3 -and $bytes[0] -eq 239 -and $bytes[1] -eq 187 -and $bytes[2] -eq 191) { Say 'BAD' '配置文件带 BOM，程序可能起不来' } else { Say 'OK' '配置无 BOM' }
  $raw = [System.Text.Encoding]::UTF8.GetString($bytes)
  if ($raw -match "dbDir:\s*'?D:\\\\?deepseek工作区\\\\_eval") { Say 'BAD' '库指向评测副本（dbDir=_eval），会写到假库' } else { Say 'OK' '库指向真库' }
  if ($raw -match 'rankRecencyWeight:\s*0') { Say 'OK' 'rankRecencyWeight 已归零' } else { Say 'WARN' 'rankRecencyWeight 没归零（0.12 默认 0.2，会压旧事）' }
  if ($raw -match 'rankProofWeight:\s*0') { Say 'OK' 'rankProofWeight 已归零' } else { Say 'WARN' 'rankProofWeight 没归零（0.12 默认 0.1）' }
  if (Test-Path $py) {
    $r = & $py -c "import yaml,sys;d=yaml.safe_load(open(sys.argv[1],encoding='utf-8'));print(len(d))" $cfg 2>&1
    if ($LASTEXITCODE -eq 0) { Say 'OK' ("YAML 可解析，" + $r + " 段") } else { Say 'BAD' ("YAML 坏了：" + ($r -join ' ')) }
  } else { Say 'WARN' '没找到 python，跳过 YAML 校验' }
}

# 3 真库
$dbDir = Join-Path $env:USERPROFILE '.dsh\engram'
if (Test-Path $node) {
  $js = 'const {DatabaseSync}=require("node:sqlite");const fs=require("fs"),p=require("path");const d=process.argv[2];let out=[];for(const f of fs.readdirSync(d)){if(!f.endsWith(".db"))continue;try{const db=new DatabaseSync(p.join(d,f),{readOnly:true});const v=db.prepare("select value from meta where key=?").get?null:null;let sv="?";try{sv=db.prepare("select value v from meta where key=?").get("schema_version").v}catch(e){}let n=db.prepare("select count(*) c from nodes where status=?").get("active").c;out.push(`${f} active=${n} schema=${sv}`);db.close()}catch(e){out.push(`${f} ERR ${e.message}`)}}console.log(out.join("\n"))'
  $tmp = Join-Path $env:TEMP ('encheck-' + [guid]::NewGuid().ToString('N') + '.cjs')
  try {
    [System.IO.File]::WriteAllText($tmp, $js, (New-Object System.Text.UTF8Encoding($false)))
    $out = @(& $node --no-warnings $tmp $dbDir 2>&1) | Where-Object { $_ -notmatch '^\(node:' }
    if ($LASTEXITCODE -eq 0 -and $out) { foreach ($line in $out) { Say 'OK' ("库 " + $line) } } else { Say 'BAD' ("读库失败：" + ($out -join ' ')) }
  } finally { Remove-Item $tmp -Force -ErrorAction SilentlyContinue }
} else { Say 'BAD' '找不到 D:\nodejs\node.exe' }

Write-Host ''
if ($bad -eq 0) { Write-Host ("== 全绿（" + $ok + " 项）==") -ForegroundColor Green }
else { Write-Host ("== 有 " + $bad + " 项红的，先别重启，把上面红字发我 ==") -ForegroundColor Red }
