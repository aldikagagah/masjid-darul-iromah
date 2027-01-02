$ErrorActionPreference = "Stop"

$frontendDir = Split-Path -Parent $PSScriptRoot
$backendDir = Join-Path $frontendDir "backend"
$mongoExe = "D:\mongodb\bin\mongod.exe"
$mongoConfig = "D:\mongodb\bin\mongod.cfg"

function Test-TcpPort {
    param([int] $Port)

    try {
        $client = New-Object System.Net.Sockets.TcpClient
        $connected = $client.ConnectAsync("127.0.0.1", $Port).Wait(500)
        $client.Close()
        return $connected
    } catch {
        return $false
    }
}

function Start-DevelopmentTerminal {
    param(
        [string] $Title,
        [string] $WorkingDirectory,
        [string] $Command
    )

    $windowCommand = "`$host.UI.RawUI.WindowTitle = '$Title'; Set-Location '$WorkingDirectory'; $Command"
    Start-Process powershell.exe -ArgumentList "-NoExit", "-Command", $windowCommand
}

if (-not (Test-Path $mongoExe)) {
    throw "MongoDB tidak ditemukan di '$mongoExe'."
}
if (-not (Test-Path $mongoConfig)) {
    throw "Konfigurasi MongoDB tidak ditemukan di '$mongoConfig'."
}

if (-not (Test-TcpPort 27017)) {
    Start-DevelopmentTerminal `
        -Title "MongoDB" `
        -WorkingDirectory "D:\mongodb\bin" `
        -Command "& '$mongoExe' --config '$mongoConfig'"
    Write-Host "MongoDB sedang dijalankan di terminal baru..."
} else {
    Write-Host "MongoDB sudah aktif di port 27017."
}

if (-not (Test-TcpPort 8081)) {
    Start-DevelopmentTerminal `
        -Title "Backend" `
        -WorkingDirectory $backendDir `
        -Command "go run ./cmd/api"
    Write-Host "Backend sedang dijalankan di terminal baru..."
} else {
    Write-Host "Backend sudah aktif di port 8081."
}

if (-not (Test-TcpPort 3000)) {
    Start-DevelopmentTerminal `
        -Title "Frontend" `
        -WorkingDirectory $frontendDir `
        -Command "npm run dev"
    Write-Host "Frontend sedang dijalankan di terminal baru..."
} else {
    Write-Host "Frontend sudah aktif di port 3000."
}

Write-Host ""
Write-Host "Buka: http://localhost:3000"
Write-Host "Health backend: http://localhost:8081/api/v1/health"
