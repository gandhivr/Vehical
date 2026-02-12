Write-Host "🚀 Setting up IoT Driver Management Dashboard..." -ForegroundColor Green
Write-Host ""

# Test if Node.js is available
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js found: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js not found. Please install Node.js first." -ForegroundColor Red
    Write-Host "Download from: https://nodejs.org/" -ForegroundColor Yellow
    Read-Host "Press Enter to exit"
    exit 1
}

# Test MongoDB connection
Write-Host "🔍 Testing MongoDB connection..." -ForegroundColor Yellow
try {
    node test-node.js
} catch {
    Write-Host "❌ Error testing Node.js/MongoDB" -ForegroundColor Red
}

Write-Host ""
Write-Host "📊 Populating dashboard with sample data..." -ForegroundColor Yellow

try {
    node populate-dashboard-data.js
    Write-Host "✅ Data population completed!" -ForegroundColor Green
} catch {
    Write-Host "❌ Error populating data: $($_.Exception.Message)" -ForegroundColor Red
    Write-Host "Make sure MongoDB is running on localhost:27017" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "🎉 Setup completed!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 Next steps:" -ForegroundColor Cyan
Write-Host "1. Start the server: npm start" -ForegroundColor White
Write-Host "2. Open browser to: http://localhost:3000" -ForegroundColor White
Write-Host "3. Dashboard should now show populated data" -ForegroundColor White
Write-Host ""
Write-Host "🔧 If dashboard still shows empty sections:" -ForegroundColor Yellow
Write-Host "- Check browser console (F12) for errors" -ForegroundColor White
Write-Host "- Verify MongoDB is running" -ForegroundColor White
Write-Host "- Check server logs for API errors" -ForegroundColor White
Write-Host ""

Read-Host "Press Enter to continue"