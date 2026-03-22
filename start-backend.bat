@echo off
title CodeOptima - Backend Server
color 0A
cls
echo.
echo ╔════════════════════════════════════════════╗
echo ║  CodeOptima Backend Server                 ║
echo ║  Starting...                               ║
echo ╚════════════════════════════════════════════╝
echo.

cd backend
call venv\Scripts\activate.bat

echo Starting Flask server...
echo.
echo The server will be available at:
echo http://localhost:5000
echo http://localhost:5000/api/health
echo.
echo Press Ctrl+C to stop the server
echo.

python app.py
pause
