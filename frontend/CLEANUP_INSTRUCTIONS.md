# CodeOptima Frontend - Cleaned Directory Structure

## ✅ Keep These Files

### Configuration Files
- `.env` - Environment variables
- `.env.example` - Environment template
- `.gitignore` - Git ignore rules
- `package.json` - Dependencies and scripts
- `vite.config.js` - Vite configuration
- `tailwind.config.js` - Tailwind configuration
- `postcss.config.js` - PostCSS configuration
- `README.md` - Documentation

### Source Files
- `src/main.jsx` - Entry point
- `src/App.jsx` - Root component
- `src/index.css` - Global Tailwind styles

### Components (JSX only)
- `src/components/Navbar.jsx`
- `src/components/CodeEditor.jsx`
- `src/components/ComplexityCard.jsx`
- `src/components/ErrorMessage.jsx`
- `src/components/LoadingSpinner.jsx`
- `src/components/PerformanceGraph.jsx`
- `src/components/BottlenecksSection.jsx`
- `src/components/SuggestionsSection.jsx`

### Pages (JSX only)
- `src/pages/HomePage.jsx`
- `src/pages/AnalyzerPage.jsx`
- `src/pages/HistoryPage.jsx`
- `src/pages/SaaSLandingPage.jsx`

### Services & Store
- `src/services/api.js` - API calls
- `src/store/analysisStore.js` - Zustand store

### Public
- `public/index.html` - Main HTML file

---

## ❌ Delete These Files

### Old Entry Points
- `src/App.js` - Replaced by App.jsx
- `src/index.js` - Replaced by main.jsx

### Old CSS Files (All styling is now Tailwind)
- `src/App.css`
- `src/components/Navbar.css`
- `src/components/CodeEditor.css`
- `src/components/ComplexityCard.css`
- `src/components/ErrorMessage.css`
- `src/components/LoadingSpinner.css`
- `src/components/PerformanceGraph.css`
- `src/components/BottlenecksSection.css`
- `src/components/SuggestionsSection.css`
- `src/pages/HomePage.css`
- `src/pages/AnalyzerPage.css`
- `src/pages/HistoryPage.css`
- `src/pages/SaaSLandingPage.css`

### Other Outdated Files
- `tsconfig.json` - Not needed for Vite
- `cleanup.sh` - Can be deleted after running

---

## 🚀 Next Steps

1. **Rename all .js component files to .jsx:**
   ```bash
   cd src/components
   for f in *.js; do mv "$f" "${f%.js}.jsx"; done
   cd ../pages
   for f in *.js; do mv "$f" "${f%.js}.jsx"; done
   ```

2. **Delete old CSS files:**
   ```bash
   find src -name "*.css" -not -name "index.css" -delete
   ```

3. **Delete old JS entry points:**
   ```bash
   rm src/App.js src/index.js tsconfig.json
   ```

4. **Verify package.json scripts:**
   ```bash
   npm run dev     # Start dev server
   npm run build   # Build for production
   npm run preview # Preview production build
   ```
