# Development Mode - Compatibility Guide

## Context Compatibility Issue - RESOLVED ✅

### The Problem

When Dev Mode was first implemented, some components were directly importing from production contexts:
- `useAuth` from `AuthContext` 
- `useCompanyContext` from `CompanyContext`

This caused errors like:
```
Error: useAuth must be used within an AuthProvider
```

### The Solution

Created **unified hooks** that automatically use the correct context based on `DEV_MODE`:

#### 1. Unified Auth Hook
**File:** `src/hooks/useUnifiedAuth.ts`

```typescript
import { useAuth } from '@/hooks/useUnifiedAuth';

// Works in both dev and production!
const { user, loading, signIn, signOut } = useAuth();
```

#### 2. Unified Company Hook  
**File:** `src/hooks/useUnifiedCompany.ts`

```typescript
import { useCompanyContext } from '@/hooks/useUnifiedCompany';

// Works in both dev and production!
const { currentCompany, companies, switchCompany } = useCompanyContext();
```

### How It Works

```typescript
// Automatically selects the right context
if (DEV_MODE) {
  useDevAuth()      // Dev mode
} else {
  useAuth()         // Production mode
}
```

### Updated Files

✅ **`NotificationsContext.tsx`** - Now uses unified auth hook  
✅ **`useUnifiedAuth.ts`** - New unified auth hook  
✅ **`useUnifiedCompany.ts`** - New unified company hook

### For Developers

#### When to Use Unified Hooks

**✅ Use unified hooks in:**
- Contexts that need auth/company data
- Shared components used in both modes
- Services that depend on user/company

**❌ Don't need unified hooks in:**
- Page components (they get the right provider)
- Components only used in one mode
- Pure UI components with no auth dependency

#### Example: Updating a Component

**Before (broken in dev mode):**
```typescript
import { useAuth } from '@/contexts/AuthContext';

function MyComponent() {
  const { user } = useAuth(); // ❌ Breaks in dev mode
}
```

**After (works in both modes):**
```typescript
import { useAuth } from '@/hooks/useUnifiedAuth';

function MyComponent() {
  const { user } = useAuth(); // ✅ Works everywhere
}
```

### Checking for Issues

If you see errors like:
- `must be used within a [X]Provider`
- `context is undefined`

**Fix:** Change the import to use the unified hook:

```typescript
// Change this:
import { useAuth } from '@/contexts/AuthContext';

// To this:
import { useAuth } from '@/hooks/useUnifiedAuth';
```

### Provider Structure

**Dev Mode (`DevApp.tsx`):**
```
DevAuthProvider
  ↓
DevCompanyProvider
  ↓
NotificationsProvider (uses useUnifiedAuth)
  ↓
Your Components
```

**Production Mode (`App.tsx`):**
```
AuthProvider
  ↓
CompanyProvider
  ↓
NotificationsProvider (uses useUnifiedAuth)
  ↓
Your Components
```

### Status

✅ **Issue:** Resolved  
✅ **Tested:** Build passing  
✅ **Documented:** This guide

### Need Help?

If you encounter similar errors:

1. Check the import statement
2. Change to unified hook if needed
3. Ensure providers are in the correct order
4. Check `DEV_MODE` is set correctly

---

**Last Updated:** October 21, 2025  
**Status:** Issue resolved, system working correctly






