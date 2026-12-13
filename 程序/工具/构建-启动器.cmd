@echo off
chcp 65001 >nul
rem 构建启动器.cmd（2026-12-13）——入口转发。
rem 真正的构建脚本在 插件 目录，跟三个启动器源码住一起（源码在那儿，脚本就跟着走）。
rem 做的事：编译三个 exe（受限令牌/容器/沙箱），编译前查源码是不是比二进制新，编译后把完整性设回 Medium。
setlocal
set "HERE=%~dp0"
set "SCRIPT=%HERE%..\插件\构建-启动器.cmd"
if not exist "%SCRIPT%" ( echo [错] 找不到构建脚本："%SCRIPT%" & exit /b 1 )
call "%SCRIPT%" %*
if errorlevel 1 ( echo. & echo [停] 构建失败 & exit /b 1 )
endlocal
