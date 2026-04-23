@echo off
echo ========================================
echo   CivicPulse - Starting Application
echo ========================================
echo.

REM Check if in correct directory
if not exist "package.json" (
    echo ERROR: Please run this script from the CivicPulse root directory
    pause
    exit /b 1
)

echo [1/2] Starting Backend Server...
echo.
start "CivicPulse Backend" cmd /k "cd backend && npm run dev"

timeout /t 3 /nobreak > nul

echo [2/2] Starting Frontend Server...
echo.
start "CivicPulse Frontend" cmd /k "npm run dev"

echo.
echo ========================================
echo   Both servers are starting!
echo ========================================
echo.
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:5173
echo.
echo Press any key to exit this window...
pause > nul
