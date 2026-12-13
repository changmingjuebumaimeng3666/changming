@echo off
chcp 65001 >nul
rem 构建启动器（2026-12-12 重写；2026-12-13 补第三个 exe + 源码二进制同步校验）
rem 为什么要脚本：手工 csc 编容易忘设完整性，源码和二进制会漂（复审 P1/P0 就是这个）。
rem 完整性必须设回 Medium：启动器自己被贴 Low，建容器进程一律报 5（房本第 6 条）。
rem 三个 exe：启动器.cs -> 启动器-受限令牌.exe、启动器-容器.cs -> 启动器-容器.exe、启动器-沙箱.cs -> 启动器-沙箱.exe
setlocal
set "HERE=%~dp0"
set "CSC=%SystemRoot%\Microsoft.NET\Framework64\v4.0.30319\csc.exe"
if not exist "%CSC%" ( echo [错] 找不到 csc：%CSC% & exit /b 1 )

rem 先查一遍：源码比二进制新，就是二进制漂了
call :check 启动器.cs 启动器-受限令牌.exe
if errorlevel 1 exit /b 1
call :check 启动器-容器.cs 启动器-容器.exe
if errorlevel 1 exit /b 1
call :check 启动器-沙箱.cs 启动器-沙箱.exe
if errorlevel 1 exit /b 1

call :build 启动器-容器.cs 启动器-容器.exe
if errorlevel 1 exit /b 1
call :build 启动器-沙箱.cs 启动器-沙箱.exe
if errorlevel 1 exit /b 1
call :build 启动器.cs 启动器-受限令牌.exe
exit /b %ERRORLEVEL%

:check
set "SRC=%HERE%%~1"
set "OUT=%HERE%%~2"
if not exist "%SRC%" ( echo [错] 找不到源码：%SRC% & exit /b 1 )
echo === %~2 ===
if not exist "%OUT%" (
  echo   二进制还没有，这回会编出来
  exit /b 0
)
node -e "const fs=require('fs');const s=fs.statSync(process.argv[1]),o=fs.statSync(process.argv[2]);console.log('  源码   : '+s.mtime.toISOString());console.log('  二进制 : '+o.mtime.toISOString());console.log(s.mtimeMs>o.mtimeMs?'  [警告] 源码比二进制新——二进制是旧的，这回会重编':'  同步：没问题')" "%SRC%" "%OUT%"
exit /b 0

:build
set "SRC=%HERE%%~1"
set "OUT=%HERE%%~2"
if not exist "%SRC%" ( echo [错] 找不到源码：%SRC% & exit /b 1 )
echo === 编译 %~2 ===
"%CSC%" /nologo /out:"%OUT%" "%SRC%"
if errorlevel 1 ( echo [错] 编译失败，%~2 的二进制没动 & exit /b 1 )
echo === 完整性设回 Medium ===
rem 已经是 Medium 就不用动：有些盘不给文件默认标签，硬设会被拒（Access is denied），
rem 硬失败会把整台机器挡在门外——那台机器上没人能改标签。
icacls "%OUT%" | findstr /i /c:"Mandatory Label\Medium" >nul
if not errorlevel 1 (
  echo   已经是 Medium，跳过。
  exit /b 0
)
icacls "%OUT%" /setintegritylevel Medium
if errorlevel 1 (
  echo [注意] 这台机器不给改完整性标签（Access is denied）。不中止。
  echo        标签不对时容器档会退到下一档，插件页会写明退到哪一档、为什么。
  exit /b 0
)
exit /b 0