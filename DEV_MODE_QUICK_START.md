# 🚀 Dev Mode - Quick Start

## You're All Set! ✅

Development Mode is now **ACTIVE** and configured.

## What You Get

✅ **No login required** - App auto-logs you in  
✅ **User switcher** - Yellow dropdown in top-right to change roles  
✅ **5 mock users** - Test as admin, HR, or employee  
✅ **2 mock companies** - Pre-configured test data  
✅ **Build freely** - Focus on features, not auth  

## Running the App

```bash
npm run dev
```

Look for the console message:
```
🚀 ========================================
🚀 DEVELOPMENT MODE ACTIVE
🚀 Auth bypassed - using mock users
🚀 ========================================
```

## Switch Users

Click the **yellow "DEV MODE"** dropdown in the top-right corner:

- 🛡️ System Administrator (all access)
- 🏢 Company Admin
- 👥 HR Manager
- 👤 John Employee
- 👤 Jane Doe

## Toggle Dev Mode

**Enable:** `src/config/dev.config.ts` → `DEV_MODE = true`  
**Disable:** `src/config/dev.config.ts` → `DEV_MODE = false`

## Files Created

```
src/
├── config/dev.config.ts          # Toggle here
├── contexts/
│   ├── DevAuthContext.tsx        # Mock auth
│   └── DevCompanyContext.tsx     # Mock companies
├── components/dev/
│   ├── UserSwitcher.tsx          # User dropdown
│   └── DevBanner.tsx             # Yellow banner
└── DevApp.tsx                     # Dev entry point
```

## That's It!

Now build your features without auth getting in the way.

When ready for production → set `DEV_MODE = false`

📖 Full guide: `DEVELOPMENT_MODE_GUIDE.md`






