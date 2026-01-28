# Equation AI - PowerShell Launcher
# Starts both frontend and backend servers

Write-Host "`n╔════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║     🚀 Starting Equation AI Application 🚀            ║" -ForegroundColor Cyan
Write-Host "╚════════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

# Load environment variables
$envFile = ".env.local"
if (Test-Path $envFile) {
    Get-Content $envFile | ForEach-Object {
        if ($_ -match '^([^=]+)=(.*)$') {
            [Environment]::SetEnvironmentVariable($matches[1], $matches[2], "Process")
        }
    }
    Write-Host "✅ Environment variables loaded`n" -ForegroundColor Green
}

# Start Backend
Write-Host "🔵 Starting Backend Server..." -ForegroundColor Blue
$backendJob = Start-Job -ScriptBlock {
    Set-Location $using:PWD
    $env:GOOGLE_API_KEY = [Environment]::GetEnvironmentVariable("GOOGLE_API_KEY", "Process")
    $env:FINNHUB_API_KEY = [Environment]::GetEnvironmentVariable("FINNHUB_API_KEY", "Process")
    $env:FMP_API_KEY = [Environment]::GetEnvironmentVariable("FMP_API_KEY", "Process")
    
    python -c @"
from dotenv import load_dotenv
load_dotenv('.env.local')
import uvicorn
from backend.main import app
print('Backend starting on http://0.0.0.0:8000')
uvicorn.run(app, host='0.0.0.0', port=8000, log_level='info')
"@
}

Start-Sleep -Seconds 3

# Start Frontend
Write-Host "🟢 Starting Frontend Server..." -ForegroundColor Green
$frontendJob = Start-Job -ScriptBlock {
    Set-Location $using:PWD
    pnpm dev
}

Start-Sleep -Seconds 2

Write-Host "`n═══════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host "✨ Equation AI is Running!" -ForegroundColor Green
Write-Host "═══════════════════════════════════════════════════════" -ForegroundColor Green
Write-Host "`n   Frontend: " -NoNewline
Write-Host "http://localhost:3000" -ForegroundColor Yellow
Write-Host "   Backend:  " -NoNewline
Write-Host "http://localhost:8000" -ForegroundColor Yellow
Write-Host "   API Docs: " -NoNewline
Write-Host "http://localhost:8000/docs" -ForegroundColor Yellow
Write-Host "`nPress Ctrl+C to stop both servers`n" -ForegroundColor Cyan

# Keep script running and show logs
try {
    while ($true) {
        $backendOutput = Receive-Job -Job $backendJob -ErrorAction SilentlyContinue
        $frontendOutput = Receive-Job -Job $frontendJob -ErrorAction SilentlyContinue
        
        if ($backendOutput) {
            Write-Host "[Backend] $backendOutput" -ForegroundColor DarkGray
        }
        if ($frontendOutput) {
            Write-Host "[Frontend] $frontendOutput" -ForegroundColor DarkGray
        }
        
        Start-Sleep -Milliseconds 500
    }
}
finally {
    Write-Host "`n`n🛑 Stopping servers..." -ForegroundColor Yellow
    Stop-Job -Job $backendJob, $frontendJob
    Remove-Job -Job $backendJob, $frontendJob
    Write-Host "✅ All servers stopped`n" -ForegroundColor Green
}
