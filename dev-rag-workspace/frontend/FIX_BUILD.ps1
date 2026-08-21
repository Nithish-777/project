# PowerShell script to fix build conflicts

Write-Host "🔧 Fixing project structure..." -ForegroundColor Cyan

# Check if old App.tsx exists in root
if (Test-Path "App.tsx") {
    Rename-Item -Path "App.tsx" -NewName "App.old.tsx" -Force
    Write-Host "✅ Moved old App.tsx to App.old.tsx" -ForegroundColor Green
} else {
    Write-Host "ℹ️  No conflicting App.tsx found in root" -ForegroundColor Blue
}

# Clear npm cache and reinstall dependencies
Write-Host "🧹 Clearing build cache..." -ForegroundColor Cyan
Remove-Item -Path "node_modules\.vite" -Force -Recurse -ErrorAction SilentlyContinue
Remove-Item -Path "dist" -Force -Recurse -ErrorAction SilentlyContinue

Write-Host "✅ Build system fixed!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Next steps:" -ForegroundColor Yellow
Write-Host "1. Start backend:  python main.py" -ForegroundColor White
Write-Host "2. Start frontend: npm run dev" -ForegroundColor White
Write-Host "3. Open browser:   http://localhost:5173" -ForegroundColor White
