@echo off
title Equation AI - Docker Launcher
cd /d "%~dp0"

echo.
echo ============================================================
echo   Starting Equation AI (Frontend + Backend) with Docker
echo ============================================================
echo.
echo Make sure Docker Desktop is running before continuing.
echo.
pause

docker compose up --build

echo.
echo Containers have stopped. Press any key to close this window.
pause >nul

