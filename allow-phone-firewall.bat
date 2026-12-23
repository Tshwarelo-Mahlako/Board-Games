@echo off
:: Batch script to allow inbound connections on Port 3000
:: Run as Administrator

echo ================================================================
echo  Allowing Port 3000 in Windows Firewall for Phone Access
echo ================================================================
echo.

net session >nul 2>&1
if %errorLevel% neq 0 (
    echo Requesting Administrator privileges...
    powershell -Command "Start-Process cmd -ArgumentList '/c netsh advfirewall firewall add rule name=""MorabarabaGamePort3000"" dir=in action=allow protocol=TCP localport=3000 profile=any & pause' -Verb runAs"
    exit /b
)

netsh advfirewall firewall add rule name="MorabarabaGamePort3000" dir=in action=allow protocol=TCP localport=3000 profile=any

echo.
echo ================================================================
echo  SUCCESS! Port 3000 is now open on your Wi-Fi network.
echo  Your phone can now load:
echo  http://192.168.22.26:3000
echo ================================================================
echo.
pause
