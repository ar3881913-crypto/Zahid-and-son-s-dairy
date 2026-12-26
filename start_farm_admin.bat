@echo off
title Zahid & Sons Dairy Farm - Admin Dashboard (Next.js)
color 0a
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
    if exist "%LOCALAPPDATA%\Programs\nodejs\node.exe" (
        set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"
    )
)
echo Starting Admin Dashboard on http://localhost:3000/admin ...
start "" http://localhost:3000/admin
npm run dev
