@echo off
cd /d %~dp0
echo Starting Guguyuan Arena...
start "Backend" cmd /k "npm run server"
timeout /t 2 /nobreak >nul
start "Frontend" cmd /k "npm run dev"
