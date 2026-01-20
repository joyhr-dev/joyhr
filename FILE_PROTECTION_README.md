# File Protection Guide

## ⚠️ Problem: Files Keep Getting Emptied

`main.tsx` and `DevApp.tsx` keep getting emptied (only 3 bytes). This is likely caused by:

1. **Multiple Node processes** - 5+ node processes running simultaneously
2. **Vite HMR conflicts** - Hot Module Replacement interfering with file writes
3. **File watcher limits** - Windows file watcher hitting limits with many files
4. **Editor conflicts** - Multiple editors watching the same files

## ✅ Solution: Use Backup Files

### Quick Restore:
```powershell
.\restore-critical-files.ps1
```

Or manually:
```powershell
Copy-Item src\main.tsx.backup -Destination src\main.tsx -Force
Copy-Item src\DevApp.tsx.backup -Destination src\DevApp.tsx -Force
```

### Automatic Restore (Recommended):

Add this to your `package.json` scripts:
```json
{
  "scripts": {
    "restore-files": "powershell -File restore-critical-files.ps1",
    "dev": "npm run restore-files && vite"
  }
}
```

## 🔍 Root Cause Analysis

### Check for Multiple Processes:
```powershell
Get-Process | Where-Object { $_.ProcessName -like "*node*" } | Select-Object ProcessName, Id
```

If you see multiple node processes, kill them:
```powershell
Get-Process | Where-Object { $_.ProcessName -eq "node" } | Stop-Process -Force
```

### Check Git Status:
```powershell
git status src/main.tsx src/DevApp.tsx
```

If files are being modified by git, add to `.gitignore`:
```
src/main.tsx
src/DevApp.tsx
```

**NOTE:** Don't commit these files if they keep getting emptied - use the backup files instead.

## 🛡️ Prevention

1. **Stop all node processes before starting dev server:**
   ```powershell
   Get-Process | Where-Object { $_.ProcessName -eq "node" } | Stop-Process -Force
   npm run dev
   ```

2. **Use backup files for critical files** - Keep `.backup` versions

3. **Check file size regularly:**
   ```powershell
   (Get-Item src\main.tsx).Length
   (Get-Item src\DevApp.tsx).Length
   ```
   Should be > 1000 bytes. If less, restore from backup.

4. **Close unnecessary editors/IDEs** - Multiple watchers can conflict

5. **Disable aggressive file watchers** if using VS Code:
   ```json
   {
     "files.watcherExclude": {
       "**/node_modules/**": true,
       "**/.vite/**": true
     }
   }
   ```

## 🔧 Vite Configuration Fix

If Vite HMR is causing issues, disable it for these files in `vite.config.ts`:
```typescript
export default defineConfig({
  server: {
    watch: {
      ignored: ['**/main.tsx', '**/DevApp.tsx']
    }
  }
});
```

**BUT** - This is not recommended as it prevents HMR for these files. Better to fix the root cause.

## 📋 Current Backup Files

- ✅ `src/main.tsx.backup` (2056 bytes)
- ✅ `src/DevApp.tsx.backup` (3780 bytes)
- ✅ `restore-critical-files.ps1` (restore script)

## 🚨 Emergency Restore

If files are empty RIGHT NOW:

1. **Quick fix:**
   ```powershell
   Copy-Item src\main.tsx.backup -Destination src\main.tsx -Force
   Copy-Item src\DevApp.tsx.backup -Destination src\DevApp.tsx -Force
   ```

2. **Verify:**
   ```powershell
   (Get-Item src\main.tsx).Length  # Should be ~2056
   (Get-Item src\DevApp.tsx).Length  # Should be ~3780
   ```

3. **Restart dev server:**
   ```powershell
   npm run dev
   ```

## 💡 Long-term Fix

The real issue is likely **multiple node processes** or **file watcher conflicts**. 

**Recommended:**
1. Use only ONE terminal for `npm run dev`
2. Stop all node processes before starting
3. Keep backup files and use restore script if needed
4. Consider adding file integrity checks to your dev workflow


