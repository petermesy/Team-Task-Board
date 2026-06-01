Write-Host "=========================================================" -ForegroundColor Cyan
Write-Host "🚀 Starting Task Board for Teams Subsystems..." -ForegroundColor Cyan
Write-Host "=========================================================" -ForegroundColor Cyan

# Check if python is installed
if (!(Get-Command python -ErrorAction SilentlyContinue)) {
    Write-Error "Python is not installed or not in system PATH. Python is required for backend-api."
    Exit
}

# Check if node is installed
if (!(Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Error "Node.js is not installed or not in system PATH. Node.js is required for reminder-service and frontend."
    Exit
}

# 1. Start Python Backend API
Write-Host "🐍 Booting Python FastAPI Backend on http://localhost:8000..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host 'Starting Backend API...' -ForegroundColor Yellow; cd backend-api; pip install -r requirements.txt; python -m uvicorn app.main:app --reload --port 8000"

# 2. Start Node.js Reminder Service
Write-Host "🟢 Booting Node.js Reminder Service on http://localhost:3002..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host 'Starting Reminder Service...' -ForegroundColor Yellow; cd reminder-service; npm install; npm start"

# 3. Start Next.js Frontend
Write-Host "⚛️ Booting Next.js Frontend Dashboard on http://127.0.0.1:3000..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Write-Host 'Starting Frontend UI...' -ForegroundColor Yellow; cd frontend; npm run dev"

Write-Host ""
Write-Host "✅ All processes launched in separate terminal windows!" -ForegroundColor Green
Write-Host "---------------------------------------------------------" -ForegroundColor Cyan
Write-Host "  - Frontend Board Dashboard: http://127.0.0.1:3000" -ForegroundColor Green
Write-Host "  - API Interactive Swagger: http://127.0.0.1:8000/docs" -ForegroundColor Green
Write-Host "  - Reminder Service Webhook: http://127.0.0.1:3002/api/reminder" -ForegroundColor Green
Write-Host "=========================================================" -ForegroundColor Cyan
Write-Host "Please check the individual console windows for outputs and logs."
