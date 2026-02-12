@echo off
REM Quick Start Script for Agora Video Call (Windows)

echo.
echo 🎥 Agora Video Call - Quick Start
echo ==================================
echo.

REM Check if .env.local exists
if not exist ".env.local" (
    echo ⚠️  .env.local file not found!
    echo.
    echo Create .env.local with your Agora credentials:
    echo.
    echo AGORA_APP_ID=your_app_id_here
    echo AGORA_APP_CERTIFICATE=your_app_certificate_here
    echo VITE_AGORA_APP_ID=your_app_id_here
    echo VITE_TOKEN_SERVER=http://localhost:5000
    echo.
    pause
    exit /b 1
)

REM Install dependencies if needed
if not exist "node_modules" (
    echo 📦 Installing dependencies...
    call npm install
    echo.
)

echo 🚀 Starting services...
echo.

REM Create separate terminals for backend and frontend
echo Starting backend server on port 5000...
start "Agora Server" cmd /k "node server.cjs"

echo Waiting for server to start...
timeout /t 2 /nobreak

echo Starting frontend dev server...
start "Agora Frontend" cmd /k "npm run dev"

echo.
echo ✅ Services started successfully!
echo.
echo 🌐 Open your browser to:
echo    http://localhost:5173
echo.
echo 📝 Close the console windows to stop services
echo.
pause
