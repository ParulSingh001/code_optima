@echo off
REM One-time setup for CodeOptima on Windows: backend virtual environment + frontend packages.

python --version >nul 2>&1 || (echo Python 3.10+ is required. & pause & exit /b 1)
node --version >nul 2>&1 || (echo Node.js 18+ is required. & pause & exit /b 1)

echo [1/3] Backend: creating virtual environment and installing packages...
cd backend
if not exist .venv python -m venv .venv
call .venv\Scripts\activate.bat
pip install -r requirements-dev.txt || (echo Installing Python packages failed. & pause & exit /b 1)

echo [2/3] Backend: creating .env from .env.example (only if it does not exist)...
if not exist .env copy .env.example .env >nul
cd ..

echo [3/3] Frontend: installing packages...
cd frontend-new
call npm install || (echo npm install failed. & pause & exit /b 1)
cd ..

echo.
echo Setup complete. Optional: add your free AI keys to backend\.env
echo Then run start-backend.bat and start-frontend.bat, and open http://localhost:3000
pause
