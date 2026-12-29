@echo off
cd /d "%~dp0"
set "NODE=node"
if not exist "%NODE%" set "NODE=node"
curl.exe -fsS http://127.0.0.1:18763/audio.js | findstr /C:"registerProcessor" >nul
if errorlevel 1 start "Sori Server" "%NODE%" server.cjs
for /L %%i in (1,1,90) do (
 curl.exe -fsS http://127.0.0.1:18763/health 2>nul | findstr Qwen >nul && goto ready
 timeout /t 2 /nobreak >nul
)
echo Server unavailable
pause
exit /b 1
:ready
start "" http://127.0.0.1:18763/
"%NODE%" ping.cjs
pause


