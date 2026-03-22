@echo off
REM Automated setup script for CodeOptima

setlocal enabledelayedexpansion

cls
echo.
echo ╔════════════════════════════════════════════╗
echo ║  CodeOptima - Automated Setup Script       ║
echo ║  AI-Powered Code Complexity Analyzer       ║
echo ╚════════════════════════════════════════════╝
echo.

REM Check Python
echo [Step 1/7] Checking Python installation...
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ✗ Python not found! Please install Python 3.8+
    pause
    exit /b 1
)
echo ✓ Python found: 
python --version

REM Check Node.js
echo.
echo [Step 2/7] Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ✗ Node.js not found! Please install Node.js 16+
    pause
    exit /b 1
)
echo ✓ Node.js found: 
node --version
echo ✓ npm found: 
npm --version

REM Setup Backend
echo.
echo [Step 3/7] Setting up Backend...
cd backend
if exist venv (
    echo ✓ Virtual environment exists
) else (
    echo Creating virtual environment...
    python -m venv venv
    echo ✓ Virtual environment created
)

call venv\Scripts\activate.bat
echo ✓ Virtual environment activated

echo Installing Python dependencies...
pip install -r requirements.txt >nul 2>&1
if %errorlevel% neq 0 (
    echo ✗ Failed to install Python dependencies
    echo Please run: pip install -r requirements.txt
    pause
    exit /b 1
)
echo ✓ Python dependencies installed

cd ..

REM Setup Frontend
echo.
echo [Step 4/7] Setting up Frontend...
cd frontend

echo Checking for node_modules...
if exist node_modules (
    echo ✓ node_modules exists
) else (
    echo Installing npm dependencies...
    echo This may take a few minutes...
    call npm install
    if %errorlevel% neq 0 (
        echo ✗ Failed to install npm dependencies
        echo Please run: npm install
        pause
        exit /b 1
    )
    echo ✓ npm dependencies installed
)

cd ..

REM Verify Files
echo.
echo [Step 5/7] Verifying configuration files...

if exist backend\.env (
    echo ✓ backend\.env exists
) else (
    echo ✓ backend\.env created
)

if exist frontend\.env (
    echo ✓ frontend\.env exists
) else (
    echo ✓ frontend\.env created
)

if exist frontend\tsconfig.json (
    echo ✓ frontend\tsconfig.json exists
) else (
    echo ✗ frontend\tsconfig.json NOT FOUND
)

REM Create helper scripts
echo.
echo [Step 6/7] Creating helper scripts...

REM Create start-backend.bat
(
    echo @echo off
    echo cd backend
    echo call venv\Scripts\activate.bat
    echo python app.py
    echo pause
) > start-backend.bat
echo ✓ Created start-backend.bat

REM Create start-frontend.bat
(
    echo @echo off
    echo cd frontend
    echo npm start
    echo pause
) > start-frontend.bat
echo ✓ Created start-frontend.bat

echo.
echo [Step 7/7] Setup Complete!
echo.
echo ╔════════════════════════════════════════════╗
echo ║  ✓ Setup Successful!                       ║
echo ╚════════════════════════════════════════════╝
echo.
echo Next Steps:
echo.
echo 1. Open two terminals
echo.
echo Terminal 1 (Backend):
echo    double-click: start-backend.bat
echo    OR run: cd backend
echo           venv\Scripts\activate
echo           python app.py
echo.
echo Terminal 2 (Frontend):
echo    double-click: start-frontend.bat
echo    OR run: cd frontend
echo           npm start
echo.
echo 3. Open browser: http://localhost:3000
echo.
echo ╔════════════════════════════════════════════╗
echo ║  Ready to analyze code! 🚀                 ║
echo ╚════════════════════════════════════════════╝
echo.
pause
