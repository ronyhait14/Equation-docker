@echo off
echo.
echo ╔════════════════════════════════════════════════════════╗
echo ║        Starting Equation AI Application                ║
echo ╚════════════════════════════════════════════════════════╝
echo.

REM Start backend in a new window
start "Equation AI Backend" cmd /k "cd /d %~dp0 && python -c "from dotenv import load_dotenv; load_dotenv('.env.local'); import uvicorn; from backend.main import app; uvicorn.run(app, host='0.0.0.0', port=8000)""

REM Wait a bit for backend to start
timeout /t 3 /nobreak >nul

REM Start frontend
start "Equation AI Frontend" cmd /k "cd /d %~dp0 && pnpm dev"

echo.
echo ✅ Application Starting...
echo.
echo    Frontend: http://localhost:3000
echo    Backend:  http://localhost:8000
echo.
echo Press any key to continue...
pause >nul
