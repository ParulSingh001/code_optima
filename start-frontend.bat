@echo off
title CodeOptima - Frontend Application
color 0B
cls
echo.
echo ╔════════════════════════════════════════════╗
echo ║  CodeOptima Frontend Application           ║
echo ║  Starting...                               ║
echo ╚════════════════════════════════════════════╝
echo.

cd frontend

echo Starting React application...
echo.
echo The application will open at:
echo http://localhost:3000
echo.
echo Press Ctrl+C to stop the application
echo.

npm start
pause
