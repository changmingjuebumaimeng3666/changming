@echo off
chcp 65001 >nul
rem 提交前检查（2026-12-12 重写）：静态检查 + 回归/冒烟 + 界面三条，一条命令跑完，绿了再提交。
rem 以前写死 node 路径、路径全写死、文件是 GBK 编码，别的机器上跑不了、中文还乱码。
rem 现在路径全从脚本位置推；node 用 PATH 上的，找不到再退到项目里的 nodejs\node.exe。
setlocal
set "ROOT=%~dp0..\.."
set "NODE=node"
where node >nul 2>nul
if errorlevel 1 if exist "%ROOT%\nodejs\node.exe" set "NODE=%ROOT%\nodejs\node.exe"
set "ESLINT=%ROOT%\小宿主\node_modules\eslint\bin\eslint.js"
if not exist "%ESLINT%" ( echo [停] 没装 eslint，去 "%ROOT%\小宿主" 跑 npm i -D eslint@9 & exit /b 1 )
cd /d "%ROOT%"

echo === 静态检查（54 条规则）===
"%NODE%" "%ESLINT%" --no-config-lookup -c eslint.config.mjs 程序 小宿主
if errorlevel 1 ( echo. & echo [停] 静态检查没过，先修这些 & exit /b 1 )

echo. & echo === 颜色令牌检查（颜色只许写在 styles.css 的令牌层里）===
"%NODE%" 小宿主\界面\查色值.mjs
if errorlevel 1 ( echo. & echo [停] 有颜色写死在组件里了，先去 styles.css 开头的令牌层给它一个位置 & exit /b 1 )

echo. & echo === 对比度检查（字放到底色上要够 WCAG AA）===
"%NODE%" 小宿主\界面\查对比度.mjs
if errorlevel 1 ( echo. & echo [停] 有字看不清了，先把那个颜色提上去 & exit /b 1 )

echo. & echo === 回归 + 冒烟 ===
"%NODE%" --test 程序/测试/*.test.mjs
if errorlevel 1 ( echo. & echo [停] 测试没过 & exit /b 1 )

echo. & echo === 界面三条（跑真产物）===
"%NODE%" 小宿主\界面\验链路.mjs
if errorlevel 1 ( echo. & echo [停] 界面链路没过 & exit /b 1 )
"%NODE%" 小宿主\界面\验思考折叠.mjs
if errorlevel 1 ( echo. & echo [停] 思考折叠没过 & exit /b 1 )
"%NODE%" 小宿主\界面\验页签.mjs
if errorlevel 1 ( echo. & echo [停] 页签没过 & exit /b 1 )

echo. & echo [全绿] 静态检查干净，测试全过，界面三条也过
if not defined CI pause
