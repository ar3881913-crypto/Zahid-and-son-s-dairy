@echo off
title Zahid & Sons Dairy Farm (Next.js)
color 0a
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
    if exist "%LOCALAPPDATA%\Programs\nodejs\node.exe" (
        set "PATH=%LOCALAPPDATA%\Programs\nodejs;%PATH%"
    )
)
echo Starting Next.js dev server on http://localhost:3000 ...
start "" http://localhost:3000
npm run dev
