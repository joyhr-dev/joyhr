# Restore Critical Files Script
# Run this if main.tsx or DevApp.tsx get emptied

Write-Host "=== Restoring Critical Files ==="

# Restore main.tsx
if (Test-Path "src\main.tsx.backup") {
    Copy-Item "src\main.tsx.backup" -Destination "src\main.tsx" -Force
    Write-Host "✅ Restored src\main.tsx"
} else {
    Write-Host "❌ Backup not found: src\main.tsx.backup"
}

# Restore DevApp.tsx
if (Test-Path "src\DevApp.tsx.backup") {
    Copy-Item "src\DevApp.tsx.backup" -Destination "src\DevApp.tsx" -Force
    Write-Host "✅ Restored src\DevApp.tsx"
} else {
    Write-Host "❌ Backup not found: src\DevApp.tsx.backup"
}

Write-Host "`n=== Verification ==="
$mainSize = (Get-Item "src\main.tsx" -ErrorAction SilentlyContinue).Length
$devAppSize = (Get-Item "src\DevApp.tsx" -ErrorAction SilentlyContinue).Length

if ($mainSize -gt 100) {
    Write-Host "✅ main.tsx: $mainSize bytes"
} else {
    Write-Host "❌ main.tsx: Only $mainSize bytes (TOO SMALL!)"
}

if ($devAppSize -gt 100) {
    Write-Host "✅ DevApp.tsx: $devAppSize bytes"
} else {
    Write-Host "❌ DevApp.tsx: Only $devAppSize bytes (TOO SMALL!)"
}

Write-Host "`nDone! Please restart your dev server."


