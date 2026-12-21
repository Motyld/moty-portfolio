@echo off
cd /d "%~dp0"
echo Starting MOTY Portfolio at http://localhost:4173/ ...
start "" /min powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0server.ps1" -Port 4173
timeout /t 1 /nobreak >nul
start "" "http://localhost:4173/"
