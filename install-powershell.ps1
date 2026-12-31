# Script para instalar PowerShell 7
$ErrorActionPreference = 'Stop'

Write-Host "Descargando PowerShell 7..." -ForegroundColor Green

# URL del instalador MSI de PowerShell 7
$url = "https://github.com/PowerShell/PowerShell/releases/download/v7.4.1/PowerShell-7.4.1-win-x64.msi"
$output = "$env:TEMP\PowerShell-7.4.1-win-x64.msi"

# Descargar el instalador
try {
    Invoke-WebRequest -Uri $url -OutFile $output -UseBasicParsing
    Write-Host "Descarga completada!" -ForegroundColor Green
    
    # Instalar PowerShell 7
    Write-Host "Instalando PowerShell 7..." -ForegroundColor Yellow
    Start-Process msiexec.exe -Wait -ArgumentList "/i `"$output`" /quiet ADD_EXPLORER_CONTEXT_MENU_OPENPOWERSHELL=1 ADD_FILE_CONTEXT_MENU_RUNPOWERSHELL=1 ENABLE_PSREMOTING=1 REGISTER_MANIFEST=1 USE_MU=1 ENABLE_MU=1"
    
    Write-Host "PowerShell 7 instalado correctamente!" -ForegroundColor Green
    Write-Host "Reinicia la terminal para usar 'pwsh'" -ForegroundColor Cyan
    
    # Limpiar archivo temporal
    Remove-Item $output -Force
    
} catch {
    Write-Host "Error durante la instalación: $_" -ForegroundColor Red
    exit 1
}
