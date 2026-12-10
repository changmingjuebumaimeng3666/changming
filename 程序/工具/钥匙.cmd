@echo off
cd /d "%~dp0"
set /p Q=keyword (empty = export all):
if "%Q%"=="" goto alldump
"D:\nodejs\node.exe" --no-warnings "%~dp0key.mjs" --word "%Q%" --limit 30
pause
goto :eof
:alldump
"D:\nodejs\node.exe" --no-warnings "%~dp0key.mjs" --html
