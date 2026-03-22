# PowerShell cleanup script for CodeOptima frontend
# Removes old files that are no longer used in the Vite setup

Write-Host "🧹 Cleaning up old files..." -ForegroundColor Green

# Remove old entry points
if (Test-Path "src/App.js") {
    Remove-Item "src/App.js" -Force
    Write-Host "✓ Deleted src/App.js" -ForegroundColor Green
}

if (Test-Path "src/index.js") {
    Remove-Item "src/index.js" -Force
    Write-Host "✓ Deleted src/index.js" -ForegroundColor Green
}

# Remove all old CSS files from components
$componentCssFiles = Get-ChildItem -Path "src/components" -Filter "*.css" -ErrorAction SilentlyContinue
foreach ($file in $componentCssFiles) {
    Remove-Item $file.FullName -Force
    Write-Host "✓ Deleted $($file.Name)" -ForegroundColor Green
}

# Remove all old CSS files from pages
$pagesCssFiles = Get-ChildItem -Path "src/pages" -Filter "*.css" -ErrorAction SilentlyContinue
foreach ($file in $pagesCssFiles) {
    Remove-Item $file.FullName -Force
    Write-Host "✓ Deleted $($file.Name)" -ForegroundColor Green
}

# Remove root CSS files that are no longer needed
if (Test-Path "src/App.css") {
    Remove-Item "src/App.css" -Force
    Write-Host "✓ Deleted src/App.css" -ForegroundColor Green
}

# Remove TypeScript config (not needed for Vite)
if (Test-Path "tsconfig.json") {
    Remove-Item "tsconfig.json" -Force
    Write-Host "✓ Deleted tsconfig.json" -ForegroundColor Green
}

# Rename all .js component files to .jsx
Write-Host "`n📝 Renaming component files to .jsx..." -ForegroundColor Cyan

$componentJsFiles = Get-ChildItem -Path "src/components" -Filter "*.js" -ErrorAction SilentlyContinue
foreach ($file in $componentJsFiles) {
    $newName = $file.Name -replace '\.js$', '.jsx'
    Rename-Item -Path $file.FullName -NewName $newName
    Write-Host "✓ Renamed $($file.Name) → $newName" -ForegroundColor Green
}

# Rename all .js page files to .jsx
$pagesJsFiles = Get-ChildItem -Path "src/pages" -Filter "*.js" -ErrorAction SilentlyContinue
foreach ($file in $pagesJsFiles) {
    $newName = $file.Name -replace '\.js$', '.jsx'
    Rename-Item -Path $file.FullName -NewName $newName
    Write-Host "✓ Renamed $($file.Name) → $newName" -ForegroundColor Green
}

Write-Host "`n✅ Cleanup complete!" -ForegroundColor Green
Write-Host "`n📝 Your project is now using:" -ForegroundColor Cyan
Write-Host "   - Vite as the build tool" -ForegroundColor White
Write-Host "   - React 18" -ForegroundColor White
Write-Host "   - Tailwind CSS for styling" -ForegroundColor White
Write-Host "   - JSX for all components" -ForegroundColor White

Write-Host "`n🚀 Next steps:" -ForegroundColor Cyan
Write-Host "   npm install" -ForegroundColor Yellow
Write-Host "   npm run dev" -ForegroundColor Yellow
