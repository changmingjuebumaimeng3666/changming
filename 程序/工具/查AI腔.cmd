@echo off
chcp 65001 >nul
set PYTHONUTF8=1
set PYTHONIOENCODING=utf-8
if "%~1"=="" (
  echo 用法：把 .md 或 .txt 文件拖到本文件上
  pause
  exit /b
)
"C:\Program Files\Python312\python.exe" "D:\deepseek工作区\工具\podcast-to-article\scripts\check_style.py" "%~1"
pause
