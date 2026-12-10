# 文档转换（2026-11-30）
# 把 docx / doc / rtf / pdf / pptx / xlsx 变成纯文本，交给内核。
# 用本机装的 Office 转，不装任何额外的东西。
#
# 用法：
#   pwsh -NoProfile -File 转换文档.ps1 -输入 <文件> -输出 <文本文件>
#
# 只读原文件，不改它。

param(
  [Parameter(Mandatory = $true)][string]$输入,
  [Parameter(Mandatory = $true)][string]$输出
)

$ErrorActionPreference = 'Stop'

function 收尾 {
  param($对象)
  if ($null -ne $对象) {
    try { [System.Runtime.InteropServices.Marshal]::ReleaseComObject($对象) | Out-Null } catch {}
  }
}

if (-not (Test-Path -LiteralPath $输入)) {
  "读不到这个文件：$输入" | Set-Content -LiteralPath $输出 -Encoding utf8
  exit 1
}

$扩展 = [System.IO.Path]::GetExtension($输入).ToLowerInvariant()

try {
  switch ($扩展) {
    { $_ -in '.docx', '.doc', '.rtf', '.pdf', '.txt', '.md' } {
      # Word 能把 pdf 直接开成可编辑文本（本机装了 Word 才行）
      $w = New-Object -ComObject Word.Application
      $w.Visible = $false
      $w.DisplayAlerts = 0
      $doc = $w.Documents.Open($输入, $false, $true)   # 只读打开
      try {
        $doc.SaveAs2($输出, 2)   # 2 = wdFormatText
      } finally {
        收尾 $doc
        $w.Quit()
        收尾 $w
      }
    }
    { $_ -in '.pptx', '.ppt' } {
      $p = New-Object -ComObject PowerPoint.Application
      $pres = $p.Presentations.Open($输入, $true, $false, $false)   # 只读
      try {
        $行们 = New-Object System.Collections.Generic.List[string]
        $页号 = 0
        foreach ($slide in $pres.Slides) {
          $页号++
          $行们.Add("【第 $页号 页】")
          foreach ($shape in $slide.Shapes) {
            try {
              if ($shape.HasTextFrame -eq -1 -and $shape.TextFrame.HasText -eq -1) {
                $行们.Add($shape.TextFrame.TextRange.Text)
              }
            } catch {}
          }
        }
        $行们 -join "`r`n" | Set-Content -LiteralPath $输出 -Encoding utf8
      } finally {
        收尾 $pres
        $p.Quit()
        收尾 $p
      }
    }
    { $_ -in '.xlsx', '.xls', '.csv' } {
      $e = New-Object -ComObject Excel.Application
      $e.Visible = $false
      $e.DisplayAlerts = $false
      $wb = $e.Workbooks.Open($输入, 0, $true)   # 只读
      try {
        $行们 = New-Object System.Collections.Generic.List[string]
        foreach ($ws in $wb.Worksheets) {
          $行们.Add("【表：$($ws.Name)】")
          $用区 = $ws.UsedRange
          if ($null -ne $用区) {
            $行数 = [Math]::Min($用区.Rows.Count, 300)
            $列数 = [Math]::Min($用区.Columns.Count, 30)
            for ($r = 1; $r -le $行数; $r++) {
              $格 = @()
              for ($c = 1; $c -le $列数; $c++) {
                $v = $用区.Cells($r, $c).Text
                $格 += ([string]$v).Trim()
              }
              $一行 = ($格 -join "`t").TrimEnd()
              if ($一行 -ne '') { $行们.Add($一行) }
            }
          }
        }
        $行们 -join "`r`n" | Set-Content -LiteralPath $输出 -Encoding utf8
      } finally {
        收尾 $wb
        $e.Quit()
        收尾 $e
      }
    }
    default {
      "这个格式我还转不了：$扩展（认得 docx/doc/rtf/pdf/pptx/xlsx/csv）" | Set-Content -LiteralPath $输出 -Encoding utf8
      exit 2
    }
  }
  exit 0
} catch {
  "转换失败：$($_.Exception.Message)" | Set-Content -LiteralPath $输出 -Encoding utf8
  exit 3
}
