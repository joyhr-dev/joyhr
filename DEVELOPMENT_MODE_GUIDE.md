# 🚀 Development Mode Guide

## Overview

The Joy HR app now has a **Development Mode** that bypasses authentication, allowing you to build features quickly without login hassles. You can instantly switch between different user roles to test various scenarios.

## Quick Start

### 1. Enable Development Mode

Development Mode is **currently ENABLED** by default. 

To toggle it, edit `src/config/dev.config.ts`:

```typescript
export const DEV_MODE = true;  // Set to false for production auth
```

### 2. Start the App

```bash
npm run dev
# or
bun dev
```

The app will automatically use Dev Mode and log you in as a System Admin.

### 3. Switch Users

Look for the **yellow "DEV MODE" banner** at the top of the screen with a user selector dropdown. Click it to instantly switch between:

- 🛡️ **System Administrator** - Full access to everything
- 🏢 **Company Admin** - Company-wide management
- 👥 **HR Admin** - HR operations and employee management  
- 👤 **Employee** - Standard employee view

## Available Mock Users

| User | Email | Role | Company |
|------|-------|------|---------|
| System Administrator | admin@joyhr.dev | system_admin | All companies |
| Company Admin | company@joyhr.dev | company_admin | JoyHR Tech Inc |
| HR Manager | hr@joyhr.dev | hr_admin | JoyHR Tech Inc |
| John Employee | employee@joyhr.dev | employee | JoyHR Tech Inc |
| Jane Doe | jane@joyhr.dev | employee | JoyHR Tech Inc |

## Mock Companies

Two companies are available in Dev Mode:

1. **JoyHR Tech Inc** (Code: JOYTECH001)
   - Technology industry
   - 50-100 employees
   
2. **Sample Corp** (Code: SAMPLE001)
   - Consulting industry
   - 10-50 employees

System admins can see and switch between all companies.

## Features

### ✅ What Works in Dev Mode

- ✅ **No login required** - Instantly access the app
- ✅ **User switching** - Test different roles instantly
- ✅ **All UI features** - Full access to all pages and components
- ✅ **Role-based views** - See how UI changes per role
- ✅ **Fast iteration** - Build features without auth overhead
- ✅ **Mock data** - Pre-populated companies and users

### ⚠️ What's Different

- ⚠️ **No database auth** - DevAuthContext provides mock data
- ⚠️ **Mock companies** - DevCompanyContext provides test companies
- ⚠️ **No persistence** - User selection saved to localStorage only
- ⚠️ **Dev indicators** - Yellow banners show you're in dev mode

### 🔄 What Still Uses Database

- ✅ **Employee data** - Real Supabase queries
- ✅ **Leave policies** - Real database operations
- ✅ **Payroll** - Real calculations and data
- ✅ **Attendance** - Real tracking

> Dev Mode only mocks authentication and company selection. All other features use real database queries.

## Switching to Production Mode

When you're ready to test with real authentication:

1. **Disable Dev Mode**
   ```typescript
   // src/config/dev.config.ts
   export const DEV_MODE = false;
   ```

2. **Restart the app**
   ```bash
   npm run dev
   ```

3. **Use real login**
   - App will load with `App.tsx` (production entry point)
   - Uses `AuthContext.tsx` for real Supabase auth
   - Uses `CompanyContext.tsx` for real company data

## Architecture

### File Structure

```
src/
├── config/
│   └── dev.config.ts          # DEV_MODE toggle
├── contexts/
│   ├── DevAuthContext.tsx     # Mock authentication
│   ├── DevCompanyContext.tsx  # Mock companies
│   ├── AuthContext.tsx        # Real authentication
│   └── CompanyContext.tsx     # Real companies
├── components/dev/
│   ├── UserSwitcher.tsx       # Dev user selector
│   └── DevBanner.tsx          # Dev mode indicator
├── DevApp.tsx                 # Dev mode entry point
├── App.tsx                    # Production entry point
└── main.tsx                   # Conditional loader
```

### How It Works

```
main.tsx
    ↓
DEV_MODE check
    ↓
┌─────────────┬──────────────┐
│  DEV_MODE   │  PROD_MODE   │
│   = true    │   = false    │
├─────────────┼──────────────┤
│  DevApp     │   App        │
│     ↓       │      ↓       │
│ DevAuth     │  AuthContext │
│ DevCompany  │  CompanyCtx  │
│ UserSwitch  │  Login Form  │
└─────────────┴──────────────┘
```

## Development Workflow

### Typical Daily Workflow

1. **Start dev server** with `DEV_MODE = true`
2. **Build features** without worrying about auth
3. **Switch users** to test different roles
4. **Test permissions** by switching between users
5. **Before committing** - briefly test with real auth

### Testing Different Roles

```typescript
// Test as System Admin
// → Select "System Administrator" from dropdown
// → Build admin features

// Test as HR Admin  
// → Select "HR Manager" from dropdown
// → Test HR operations

// Test as Employee
// → Select "John Employee" from dropdown
// → Verify employee restrictions
```

## Configuration Options

All config options in `src/config/dev.config.ts`:

```typescript
export const DEV_CONFIG = {
  // Show dev tools in the UI
  showDevTools: DEV_MODE,
  
  // Show user switcher in header
  showUserSwitcher: DEV_MODE,
  
  // Auto-login on app start
  autoLogin: DEV_MODE,
  
  // Show dev mode banner
  showDevBanner: DEV_MODE,
};
```

## Adding More Mock Users

Edit `src/contexts/DevAuthContext.tsx`:

```typescript
export const DEV_USERS: DevUser[] = [
  // ... existing users
  {
    id: 'dev-new-user-001',
    email: 'newuser@joyhr.dev',
    role: 'hr_admin',
    first_name: 'New',
    last_name: 'User',
    companyId: 'dev-company-1',
    companyName: 'JoyHR Tech Inc',
  },
];
```

## Adding More Mock Companies

Edit `src/contexts/DevCompanyContext.tsx`:

```typescript
const MOCK_COMPANIES: Company[] = [
  // ... existing companies
  {
    id: 'dev-company-3',
    name: 'Your Company Name',
    code: 'YOURCODE001',
    // ... other fields
  },
];
```

## Troubleshooting

### Issue: App still asking for login

**Solution:** Check that `DEV_MODE = true` in `src/config/dev.config.ts`

### Issue: User switcher not showing

**Solution:** Check `DEV_CONFIG.showUserSwitcher` is `true`

### Issue: Database queries failing

**Solution:** Dev mode still requires Supabase connection for data. Check:
- Supabase client is configured
- Environment variables are set
- Database is accessible

### Issue: Want to test real auth temporarily

**Solution:** 
```typescript
// Quick toggle without editing file
localStorage.setItem('force_real_auth', 'true');
// Refresh page
// To disable:
localStorage.removeItem('force_real_auth');
```

## Best Practices

### ✅ Do

- ✅ Keep `DEV_MODE = true` during active development
- ✅ Test features with multiple user roles
- ✅ Switch to production mode before deployment
- ✅ Add new mock users as needed for testing
- ✅ Keep mock data realistic

### ❌ Don't

- ❌ Deploy with `DEV_MODE = true`
- ❌ Remove dev files (they're for development)
- ❌ Hardcode dev user IDs in features
- ❌ Skip testing with real auth before production

## FAQ

**Q: Will this be in production?**
A: No. When you build for production, set `DEV_MODE = false`. The dev files will be tree-shaken out during build.

**Q: Can I use both dev and real auth?**
A: Yes! Just toggle `DEV_MODE` in the config file.

**Q: Does this affect database queries?**
A: No. Only authentication and company context are mocked. All other queries work normally.

**Q: How do I add authorization checks?**
A: Use the `user.role` from context. It works the same in both modes:
```typescript
const { user } = useDevAuth(); // or useAuth() in prod
if (user.role === 'system_admin') {
  // Show admin features
}
```

**Q: What happens when I'm ready for production?**
A: Simply set `DEV_MODE = false`, and the app switches to real auth. No code changes needed!

## Next Steps

Now that dev mode is set up:

1. **Start building features** without auth friction
2. **Test with different roles** using the user switcher
3. **Add authorization logic** knowing it will work in production
4. **Switch to real auth** when ready to test end-to-end

Happy coding! 🚀






