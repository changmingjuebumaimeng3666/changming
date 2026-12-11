@echo off
rem 提交前检查（2026-12-11）：静态检查 + 回归/冒烟 + 界面三条，一条命令跑完，绿了再提交。
setlocal
set NODE=E:\长命\nodejs\node.exe
set ESLINT=E:\长命\小宿主\node_modules\eslint\bin\eslint.js
if not exist "%ESLINT%" ( echo [停] 没装 eslint，去 E:\长命\小宿主 跑 npm i -D eslint@9 & pause & exit /b 1 )
cd /d E:\长命
echo === 静态检查（no-undef）===
"%NODE%" "%ESLINT%" --no-config-lookup -c eslint.config.mjs 程序 小宿主
if errorlevel 1 ( echo. & echo [停] 静态检查没过，先修这些 & pause & exit /b 1 )
echo. & echo === 回归 + 冒烟 ===
"%NODE%" --test 程序/测试/*.test.mjs
if errorlevel 1 ( echo. & echo [停] 测试没过 & pause & exit /b 1 )
echo. & echo === 界面三条（跑真产物）===
"%NODE%" 小宿主\界面\验链路.mjs
if errorlevel 1 ( echo. & echo [停] 界面链路没过 & pause & exit /b 1 )
"%NODE%" 小宿主\界面\验思考折叠.mjs
if errorlevel 1 ( echo. & echo [停] 思考折叠没过 & pause & exit /b 1 )
"%NODE%" 小宿主\界面\验页签.mjs
if errorlevel 1 ( echo. & echo [停] 页签没过 & pause & exit /b 1 )
echo. & echo [全绿] 静态检查干净，测试全过，界面三条也过
pause
