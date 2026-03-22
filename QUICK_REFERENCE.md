# Quick Reference Guide

## 🚀 Start Here (2 minutes)

### Prerequisites
```
✓ Python 3.8+
✓ Node.js 16+
✓ Git
```

### One-Time Setup

**Backend (Terminal 1)**:
```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```

**Frontend (Terminal 2)**:
```bash
cd frontend
npm install
```

### Run Every Time

**Backend**:
```bash
cd backend
venv\Scripts\activate
python app.py
```

**Frontend** (new terminal):
```bash
cd frontend
npm start
```

**Open**: `http://localhost:3000`

---

## 📚 Documentation Map

| Document | Purpose | Read Time |
|----------|---------|-----------|
| **GETTING_STARTED.md** | Quick setup | 5 min |
| **README.md** | Project overview | 10 min |
| **PROJECT_SUMMARY.md** | What's built | 8 min |
| **ARCHITECTURE.md** | System design | 10 min |
| **IMPLEMENTATION_CHECKLIST.md** | Status & features | 5 min |
| **docs/BACKEND_SETUP.md** | Backend details | 15 min |
| **docs/FRONTEND_SETUP.md** | Frontend details | 15 min |

**Start with**: `GETTING_STARTED.md`

---

## 🎯 Key Features

### ✨ Analysis
```
Time Complexity       → O(1) to O(n!)
Space Complexity      → Memory analysis
Bottleneck Detection  → Performance issues
AI Suggestions        → Optimization tips
Data Structures       → Recommended choices
Performance Graphs    → Visual metrics
```

### 🌐 Supported Languages
```
Python   → Full AST analysis
Java     → Regex-based analysis
C++      → Regex-based analysis
```

### 🎨 User Interface
```
HomePage      → Features showcase
AnalyzerPage  → Code analysis
HistoryPage   → Previous analyses
```

---

## 🔧 Common Tasks

### Add New Component
```
1. Create: src/components/MyComponent.js
2. Create: src/components/MyComponent.css
3. Import in parent component
4. Use in JSX
```

### Add New API Endpoint
```
1. Create handler in routes/
2. Define blueprint route
3. Import in app.py
4. Register blueprint
```

### Fix "Port Already in Use"
```bash
# Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# Mac/Linux
lsof -i :5000
kill -9 <PID>
```

### Debug Issue
```
1. Check browser console (F12)
2. Check Network tab for API calls
3. Check backend console for errors
4. Check .env file configuration
```

---

## 📁 File Locations

### Most Important Files
```
backend/
  ├── app.py              ← Start backend here
  ├── .env                ← Your secret keys
  └── analyzers/          ← Analysis logic

frontend/
  ├── src/App.js          ← Main component
  ├── .env                ← API URL
  └── src/pages/          ← Pages
```

### Configuration Files
```
Backend:  .env, config.py
Frontend: .env, tailwind.config.js
```

---

## 🔌 API Endpoints

```bash
# Test health
curl http://localhost:5000/api/health

# Get languages
curl http://localhost:5000/api/languages

# Analyze code (POST)
curl -X POST http://localhost:5000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"code":"print(1+1)","language":"python"}'
```

---

## 💾 Project Structure

```
codeoptima/
├── backend/          (Python)
├── frontend/         (React)
├── docs/            (Guides)
├── README.md        (Main)
└── GETTING_STARTED.md (👈 Start here)
```

---

## 🐛 Troubleshooting

| Issue | Solution |
|-------|----------|
| Backend won't start | Check: Python 3.8+, pip install, .env exists |
| Frontend won't load | Check: npm install, .env has API URL |
| "Module not found" | Run: `pip install -r requirements.txt` or `npm install` |
| No results showing | Check Network tab (F12), backend running? |
| Code won't execute | Check: Python syntax, timeout (5 sec max) |

---

## 🎓 Example Usage

### Analyze Bubble Sort
```python
def bubble_sort(arr):
    n = len(arr)
    for i in range(n):
        for j in range(0, n-i-1):
            if arr[j] > arr[j+1]:
                arr[j], arr[j+1] = arr[j+1], arr[j]
    return arr
```

**Results**:
- Time: `O(n²)` ✓
- Space: `O(1)` ✓
- Issue: Nested loops detected
- Suggestion: Use merge sort or quicksort

---

## 🚀 Deployment

### Deploy Backend
```bash
# Heroku
heroku create
git push heroku main

# AWS/DigitalOcean
# Copy code to server
# Install dependencies
# Run: python app.py
```

### Deploy Frontend
```bash
# Vercel
npm run build
vercel

# Netlify
# Drag build/ folder to Netlify

# GitHub Pages
npm run build
# Push build/ to gh-pages branch
```

---

## 📊 Status

| Component | Status |
|-----------|--------|
| Backend | ✅ Complete |
| Frontend | ✅ Complete |
| Analysis | ✅ Complete |
| Documentation | ✅ Complete |
| **Overall** | **✅ READY** |

---

## 🎯 What's Next?

1. **Run it**: Follow GETTING_STARTED.md
2. **Test it**: Analyze some code
3. **Explore it**: Check all pages
4. **Customize it**: Add your features
5. **Deploy it**: Send to production
6. **Present it**: Your FYP demo! 🎉

---

## 📞 Need Help?

1. Check **GETTING_STARTED.md** - Quick start
2. Check **docs/** folder - Detailed guides
3. Check **IMPLEMENTATION_CHECKLIST.md** - What's included
4. Check **ARCHITECTURE.md** - How it works

---

## 💡 Pro Tips

✅ Start backend first, then frontend
✅ Use browser DevTools for debugging
✅ Check console.logs in both frontend & backend
✅ Keep .env files secure (never commit)
✅ Test with small code samples first
✅ Check Network tab if results don't show

---

## 🎁 Bonus Features

- History tracking (localStorage ready)
- Copy to clipboard buttons
- Responsive design (works on phone)
- Animated loading states
- Color-coded severity levels
- Interactive performance graphs
- Smooth page transitions

---

## 📋 Checklist Before Submission

- [ ] Backend runs without errors
- [ ] Frontend loads at localhost:3000
- [ ] Can analyze code successfully
- [ ] Results display correctly
- [ ] Navigation works
- [ ] No console errors
- [ ] Documentation complete
- [ ] README is clear

---

## 🔑 Environment Variables

### Backend (.env)
```
FLASK_ENV=development
SECRET_KEY=any-secret-key
MONGODB_URI=mongodb://localhost:27017/codeoptima
PORT=5000
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
```

---

## 📱 Test on Mobile

```bash
# Find your IP
ipconfig getifaddr en0  # Mac
ipconfig               # Windows

# Access from phone
http://<YOUR_IP>:3000
```

---

**You're all set!** 🚀

Start with `GETTING_STARTED.md` and enjoy your project!
