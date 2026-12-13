@echo off
chcp 65001 >nul
rem 恢复.cmd（2026-12-13）——从备份包把东西放回去。
rem 规矩：恢复前先拍快照；默认不覆盖已有文件。
rem 用法：
rem   恢复.cmd                        用 备份\ 里最新的一份，恢复到长命根
rem   恢复.cmd -包 <路径.zip>           指定备份包
rem   恢复.cmd -到 <目录>               恢复到别的目录（演练用）
rem   恢复.cmd -覆盖                    覆盖已有文件
setlocal
set "HERE=%~dp0"
set "SCRIPT=%HERE%恢复.ps1"
where pwsh >nul 2>nul
if errorlevel 1 (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%SCRIPT%" %*
) else (
  pwsh -NoProfile -File "%SCRIPT%" %*
)
if errorlevel 1 ( echo. & echo [停] 恢复失败 & exit /b 1 )
endlocal