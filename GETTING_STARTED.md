# Getting Started Guide

## Quick Start (5 minutes)

### Prerequisites
- Python 3.8+ ([Download](https://www.python.org/downloads/))
- Node.js 16+ ([Download](https://nodejs.org/))
- Git

### Step 1: Clone/Setup Project

```bash
cd c:\Users\singh\OneDrive\Desktop\codeoptima
```

### Step 2: Setup Backend

```bash
# Navigate to backend
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment (Windows)
venv\Scripts\activate

# Activate virtual environment (macOS/Linux)
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file (copy from .env.example)
copy .env.example .env

# OR on macOS/Linux:
cp .env.example .env

# Start backend server
python app.py
```

**Expected output:**
```
WARNING in app.logger_config: LOGGER_CONFIG_DICT is empty
 * Running on http://127.0.0.1:5000
```

✅ Backend running on `http://localhost:5000`

### Step 3: Setup Frontend (in new terminal)

```bash
# Navigate to frontend
cd frontend

# Install dependencies
npm install

# Create .env file
echo REACT_APP_API_URL=http://localhost:5000/api > .env

# OR on macOS/Linux:
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env

# Start development server
npm start
```

✅ Frontend running on `http://localhost:3000`

## First Analysis

1. Open browser to `http://localhost:3000`
2. Click "Start Analyzing" or navigate to "Analyzer"
3. Paste sample code:

```python
def bubble_sort(arr):
    n = len(arr)
    for i in range(n):
        for j in range(0, n-i-1):
            if arr[j] > arr[j+1]:
                arr[j], arr[j+1] = arr[j+1], arr[j]
    return arr
```

4. Click "Analyze Code"
5. View results:
   - ✓ Time Complexity: `O(n²)`
   - ✓ Space Complexity: `O(1)`
   - ✓ Bottlenecks: Nested loops detected
   - ✓ Suggestions: Use better algorithms

## Folder Structure

```
codeoptima/
├── backend/              # Flask API
├── frontend/             # React app
├── docs/                 # Documentation
│   ├── BACKEND_SETUP.md
│   └── FRONTEND_SETUP.md
├── README.md
├── .gitignore
└── .env (local, not in git)
```

## Troubleshooting

### "Port already in use"
```bash
# Find and kill process using port
# Windows:
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# macOS/Linux:
lsof -i :5000
kill -9 <PID>
```

### "Module not found" error
```bash
# Reinstall dependencies
pip install -r requirements.txt --force-reinstall

# Or for frontend:
rm -rf node_modules
npm install
```

### Backend not responding
1. Check backend is running: `http://localhost:5000/api/health`
2. Check `.env` file exists in backend folder
3. Verify firewall isn't blocking port 5000

### Frontend not loading
1. Clear browser cache (Ctrl+Shift+Delete)
2. Check `.env` file has `REACT_APP_API_URL=http://localhost:5000/api`
3. Restart React server (Ctrl+C, then `npm start`)

## Next Steps

### 1. Customize
- Edit `backend/.env` for your API keys
- Modify colors in `frontend/src/App.css`
- Add more languages in analyzers

### 2. Enhance Features
- Add database persistence (MongoDB)
- Implement user authentication
- Add more analysis metrics
- Integrate real AI APIs

### 3. Deploy
- Backend: Deploy to Heroku, AWS, or DigitalOcean
- Frontend: Deploy to Vercel, Netlify, or GitHub Pages

## File Checklist

### Backend Files Created
- ✓ `app.py` - Main application
- ✓ `config.py` - Configuration
- ✓ `requirements.txt` - Dependencies
- ✓ `.env` - Environment variables
- ✓ `analyzers/static_analyzer.py`
- ✓ `analyzers/dynamic_analyzer.py`
- ✓ `analyzers/ai_optimizer.py`
- ✓ `routes/analysis_routes.py`
- ✓ `routes/history_routes.py`

### Frontend Files Created
- ✓ `package.json` - Dependencies
- ✓ `src/App.js` - Main app
- ✓ `src/index.js` - Entry point
- ✓ `public/index.html` - HTML template
- ✓ All components in `src/components/`
- ✓ All pages in `src/pages/`
- ✓ `src/services/api.js` - API client
- ✓ `src/store/analysisStore.js` - State management

## Key Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| GET | `/api/health` | Check if API is running |
| POST | `/api/analyze` | Analyze code |
| GET | `/api/languages` | Get supported languages |
| GET | `/api/history` | Get analysis history |

## Support

For issues or questions:
1. Check troubleshooting section above
2. Review documentation in `/docs`
3. Check terminal output for error messages

## Commands Reference

### Backend
```bash
# Start server
python app.py

# Run with specific config
FLASK_ENV=production python app.py

# Run on different port
PORT=8000 python app.py
```

### Frontend
```bash
# Start dev server
npm start

# Build for production
npm run build

# Run tests
npm test

# Clear cache
npm cache clean --force
```

---

**You're all set!** 🎉

Your AI Code Complexity Analyzer is now running. Start analyzing code at `http://localhost:3000`
