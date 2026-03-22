@echo off
REM Verification script for CodeOptima project

echo.
echo ================================
echo CodeOptima - Verification Check
echo ================================
echo.

echo [1/6] Checking Node.js...
node --version
npm --version

echo.
echo [2/6] Checking backend .env...
if exist backend\.env (
    echo ✓ backend\.env exists
) else (
    echo ✗ backend\.env NOT FOUND
)

echo.
echo [3/6] Checking frontend .env...
if exist frontend\.env (
    echo ✓ frontend\.env exists
) else (
    echo ✗ frontend\.env NOT FOUND
)

echo.
echo [4/6] Checking tsconfig.json...
if exist frontend\tsconfig.json (
    echo ✓ frontend\tsconfig.json exists
) else (
    echo ✗ frontend\tsconfig.json NOT FOUND
)

echo.
echo [5/6] Checking package.json...
if exist frontend\package.json (
    echo ✓ frontend\package.json exists
) else (
    echo ✗ frontend\package.json NOT FOUND
)

echo.
echo [6/6] Checking requirements.txt...
if exist backend\requirements.txt (
    echo ✓ backend\requirements.txt exists
) else (
    echo ✗ backend\requirements.txt NOT FOUND
)

echo.
echo ================================
echo Verification Complete!
echo ================================
echo.
echo Next Steps:
echo 1. cd frontend
echo 2. npm install
echo 3. In another terminal: cd backend
echo 4. pip install -r requirements.txt
echo 5. python app.py
echo 6. npm start (from frontend terminal)
echo.
pause
