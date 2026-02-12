@echo off
echo ========================================
echo Transportation Management System
echo ========================================
echo.

echo Checking your network IP...
node setup-network-access.js
echo.

echo ========================================
echo Starting Server...
echo ========================================
echo.
echo IMPORTANT: Keep this window open!
echo Press Ctrl+C to stop the server
echo.

node server.js

pause
