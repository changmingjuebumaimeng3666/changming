@echo off
chcp 65001 >nul
rem 备份.cmd（2026-12-13）——把记忆、会话、配置、钥匙打成一个带日期的包，落到 备份\。
rem 用法：
rem   备份.cmd              正常备份（不含模型权重和索引）
rem   备份.cmd -全量         连模型权重和索引一起备（很大）
rem   备份.cmd -不含钥匙     不带 .env 和 模型.json
rem   备份.cmd -保留 3       只留最近 3 份（默认 7）
setlocal
set "HERE=%~dp0"
set "SCRIPT=%HERE%备份.ps1"
where pwsh >nul 2>nul
if errorlevel 1 (
  powershell -NoProfile -ExecutionPolicy Bypass -File "%SCRIPT%" %*
) else (
  pwsh -NoProfile -File "%SCRIPT%" %*
)
if errorlevel 1 ( echo. & echo [停] 备份失败 & exit /b 1 )
endlocal