@echo off
echo ========================================
echo Setting Up Firewall for Network Access
echo ========================================
echo.
echo This will allow other devices to connect
echo to your server on port 3000
echo.
echo NOTE: You need to run this as Administrator!
echo Right-click this file and select "Run as administrator"
echo.
pause

netsh advfirewall firewall add rule name="Node.js Server Port 3000" dir=in action=allow protocol=TCP localport=3000

echo.
echo ========================================
if %errorlevel% == 0 (
    echo SUCCESS! Firewall configured.
    echo You can now run start-server.bat
) else (
    echo FAILED! Please run as Administrator.
    echo Right-click this file and select "Run as administrator"
)
echo ========================================
echo.
pause
