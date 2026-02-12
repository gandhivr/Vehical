@echo off
echo Setting up Python environment for Driver Monitoring System...

REM Check if Python is installed
py --version >nul 2>&1
if errorlevel 1 (
    echo Python is not installed or not accessible
    echo Please install Python 3.8+ from https://python.org
    pause
    exit /b 1
)

REM Create virtual environment
echo Creating Python virtual environment...
py -m venv python-env

REM Activate virtual environment
echo Activating virtual environment...
call python-env\Scripts\activate.bat

REM Install requirements
echo Installing Python packages...
python -m pip install --upgrade pip
pip install -r python-integration\requirements.txt

echo.
echo Python environment setup complete!
echo.
echo To activate the environment in the future, run:
echo python-env\Scripts\activate.bat
echo.
pause