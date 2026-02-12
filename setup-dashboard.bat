@echo off
echo Setting up IoT Driver Management Dashboard...
echo.

echo Installing dependencies...
call npm install
echo.

echo Populating dashboard data...
node populate-dashboard-data.js
echo.

echo Setup completed! 
echo.
echo To start the server, run:
echo   npm start
echo.
echo Then open your browser to: http://localhost:3000
echo.
pause