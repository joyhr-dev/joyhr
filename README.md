# Joy HR - Hybrid Hub

A comprehensive HR management system built with React/TypeScript frontend and Python backend services.

## 🏗️ Project Structure

```
joy-hr-hybrid-hub/
├── frontend/              # React/TypeScript frontend (current codebase)
│   ├── src/
│   ├── package.json
│   └── vite.config.ts
│
├── backend/               # Python backend services
│   ├── payroll/          # Payroll calculation service
│   └── ocr/              # OCR service for onboarding
│
├── shared/               # Shared types and contracts
│   ├── types/
│   └── contracts/
│
└── supabase/             # Database migrations and functions
```

## 🚀 Quick Start

### Frontend Development

```bash
cd frontend  # (or root directory for now)
npm install
npm run dev
```

The frontend will be available at `http://localhost:8080`

### Backend Services (Coming Soon)

**Payroll Service:**
```bash
cd backend/payroll
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

**OCR Service:**
```bash
cd backend/ocr
python -m venv venv
venv\Scripts\activate  # Windows
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

## 📋 Features

### Current Features
- ✅ Employee Management
- ✅ Attendance Tracking
- ✅ Leave Management
- ✅ Payroll Processing
- ✅ Reports & Analytics
- ✅ Company Settings
- ✅ Multi-tenant Support
- ✅ Development Mode

### Planned Features
- 🔄 Python Payroll Calculation Service
- 🔄 OCR Document Processing for Onboarding
- 🔄 Advanced Reporting
- 🔄 Mobile App

## 🛠️ Technology Stack

**Frontend:**
- React 18
- TypeScript
- Vite
- Tailwind CSS
- Shadcn UI
- React Query
- Supabase Client

**Backend:**
- Python (FastAPI)
- Supabase (PostgreSQL)

**DevOps:**
- Git/GitHub
- Docker (planned)
- CI/CD (planned)

## 📝 Development

### Git Workflow

```bash
# Create feature branch
git checkout -b feature/your-feature-name

# Make changes and commit
git add .
git commit -m "feat: your feature description"

# Push to remote
git push origin feature/your-feature-name
```

### Commit Message Format

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation
- `refactor:` - Code refactoring
- `chore:` - Maintenance tasks

## 🔐 Environment Variables

Create `.env` file in root:

```env
VITE_PAYROLL_API_URL=http://localhost:8000
VITE_OCR_API_URL=http://localhost:8001
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_key
```

## 📚 Documentation

- [Development Mode Guide](./DEV_MODE_QUICK_START.md)
- [Complete Implementation Summary](./COMPLETE_IMPLEMENTATION_SUMMARY.md)
- [Leave Management](./LEAVE_MANAGEMENT_README.md)
- [Shifts & Holidays](./SHIFTS_AND_HOLIDAYS_COMPLETE.md)

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'feat: Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is proprietary software.

## 👥 Team

- **joyhr-dev** - Development Team

---

**Repository:** [https://github.com/joyhr-dev/joyhr](https://github.com/joyhr-dev/joyhr)
