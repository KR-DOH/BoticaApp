@echo off
echo Instalando PowerShell 7...
echo.

REM Intentar con winget primero
winget install --id Microsoft.PowerShell --source winget --silent --accept-package-agreements --accept-source-agreements
if %errorlevel% equ 0 (
    echo PowerShell 7 instalado con winget!
    goto :end
)

echo winget no disponible, usando instalador directo...
echo.

REM Descargar e instalar desde GitHub
powershell -Command "& {$ProgressPreference = 'SilentlyContinue'; Invoke-WebRequest -Uri 'https://github.com/PowerShell/PowerShell/releases/download/v7.4.1/PowerShell-7.4.1-win-x64.msi' -OutFile '%TEMP%\PowerShell-7.4.1.msi'}"

if exist "%TEMP%\PowerShell-7.4.1.msi" (
    echo Instalando PowerShell 7...
    msiexec /i "%TEMP%\PowerShell-7.4.1.msi" /quiet /norestart ADD_EXPLORER_CONTEXT_MENU_OPENPOWERSHELL=1 ADD_FILE_CONTEXT_MENU_RUNPOWERSHELL=1 ENABLE_PSREMOTING=1 REGISTER_MANIFEST=1
    echo.
    echo Instalacion completada!
    del "%TEMP%\PowerShell-7.4.1.msi"
) else (
    echo Error: No se pudo descargar el instalador
    exit /b 1
)

:end
echo.
echo PowerShell 7 instalado correctamente!
echo La ruta de pwsh.exe deberia estar en: C:\Program Files\PowerShell\7\pwsh.exe
echo.
pause
