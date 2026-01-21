# Git Setup Guide for joyhr-dev Repository

## 🔐 Authentication Issue

The push failed because your local git is configured with a different GitHub account (`alfredlim2186`). You need to authenticate as `joyhr-dev`.

## ✅ Solution Options

### Option 1: Use Personal Access Token (Recommended)

1. **Create a Personal Access Token:**
   - Go to: https://github.com/settings/tokens
   - Click "Generate new token" → "Generate new token (classic)"
   - Name: `joyhr-dev-repo-access`
   - Select scopes: `repo` (full control)
   - Generate token and **copy it** (you won't see it again!)

2. **Update remote URL with token:**
   ```powershell
   git remote set-url origin https://joyhr-dev:YOUR_TOKEN@github.com/joyhr-dev/joyhr.git
   ```

3. **Push again:**
   ```powershell
   git push -u origin main
   ```

### Option 2: Use SSH (More Secure)

1. **Generate SSH key (if you don't have one):**
   ```powershell
   ssh-keygen -t ed25519 -C "your-email@example.com"
   ```

2. **Add SSH key to GitHub:**
   - Copy public key: `cat ~/.ssh/id_ed25519.pub`
   - Go to: https://github.com/settings/keys
   - Click "New SSH key"
   - Paste key and save

3. **Update remote to use SSH:**
   ```powershell
   git remote set-url origin git@github.com:joyhr-dev/joyhr.git
   ```

4. **Push:**
   ```powershell
   git push -u origin main
   ```

### Option 3: Use GitHub CLI

1. **Install GitHub CLI:**
   ```powershell
   winget install GitHub.cli
   ```

2. **Authenticate:**
   ```powershell
   gh auth login
   ```
   - Select GitHub.com
   - Select HTTPS
   - Authenticate with browser
   - Select account: `joyhr-dev`

3. **Push:**
   ```powershell
   git push -u origin main
   ```

## 🔧 Update Git Config (Optional)

If you want to use different credentials for this repo only:

```powershell
# Set user for this repo only
git config user.name "joyhr-dev"
git config user.email "your-joyhr-dev-email@example.com"
```

## ✅ Verify Setup

```powershell
# Check remote URL
git remote -v

# Check current user
git config user.name
git config user.email
```

## 📝 Next Steps After Authentication

Once you can push successfully:

1. **Create branches for development:**
   ```powershell
   git checkout -b develop
   git push -u origin develop
   ```

2. **Set up branch protection (on GitHub):**
   - Go to repository Settings → Branches
   - Add rule for `main` branch
   - Require pull request reviews

3. **Start working on features:**
   ```powershell
   git checkout -b feature/python-backend-setup
   # Make changes
   git add .
   git commit -m "feat: add Python backend structure"
   git push -u origin feature/python-backend-setup
   ```

---

**Repository:** https://github.com/joyhr-dev/joyhr

