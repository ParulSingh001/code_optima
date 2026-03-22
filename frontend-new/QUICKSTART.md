# Quick Start Guide

## 🚀 Getting Started in 5 Minutes

### Prerequisites
- Node.js v16+ installed
- npm or yarn package manager
- Backend API running on `http://localhost:5000`

### Installation

1. **Navigate to frontend directory**:
```bash
cd frontend-new
```

2. **Install dependencies**:
```bash
npm install
```

3. **Start development server**:
```bash
npm run dev
```

4. **Open in browser**:
```
http://localhost:3000
```

## 📋 Project Setup

### Environment Configuration

Create `.env.local` file (optional):
```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_ENV=development
```

### Directory Structure Overview

```
frontend-new/
├── src/
│   ├── components/       # Reusable UI components
│   ├── pages/           # Full page components
│   ├── styles/          # CSS files
│   ├── services/        # API services
│   ├── hooks/           # Custom hooks
│   ├── constants/       # Constants & config
│   ├── utils/           # Helper functions
│   └── App.jsx          # Main app
├── public/              # Static files
└── package.json         # Dependencies
```

## 🎯 Main Features

### 1. Dashboard
- View statistics and recent analyses
- Quick navigation to analyzer
- Feature overview

### 2. Code Analyzer
- Submit code for analysis
- Supports: Python, JavaScript, Java, C++, C
- Get complexity metrics and suggestions

### 3. Analysis History
- View all previous analyses
- Search and filter capabilities
- Access detailed results

### 4. Analysis Details
- View comprehensive analysis data
- Multiple tabs: Overview, Static, Dynamic, Code
- Issues and optimization suggestions

## 🔧 Common Tasks

### Running Development Server
```bash
npm run dev
```
Server runs on `http://localhost:3000`

### Building for Production
```bash
npm run build
```
Creates optimized build in `dist/` folder

### Running Linter
```bash
npm run lint
```
Checks code quality and style

### Preview Production Build
```bash
npm run preview
```
Preview optimized build locally

## 📁 File Organization

### Adding a New Page

1. **Create component** in `src/pages/NewPage.jsx`:
```javascript
const NewPage = ({ navigateTo }) => {
  return <div>New Page Content</div>
}
export default NewPage
```

2. **Create styles** in `src/styles/new-page.css`:
```css
/* Styles for new page */
```

3. **Add route** in `src/App.jsx`:
```javascript
case 'newpage':
  return <NewPage navigateTo={navigateTo} />
```

4. **Add navigation** in `src/components/Sidebar.jsx`:
```javascript
{ id: 'newpage', label: 'New Page', icon: 'icon' }
```

### Adding a Component

1. **Create** in `src/components/NewComponent.jsx`
2. **Create styles** in `src/components/NewComponent.css`
3. **Import** where needed
4. **Use** in JSX

### Adding a Utility Function

1. **Add** to `src/utils/helpers.js`:
```javascript
export const myFunction = (param) => {
  // Implementation
}
```

2. **Import** where needed:
```javascript
import { myFunction } from '@/utils/helpers'
```

## 🎨 Styling Guide

### Using CSS Variables
```css
color: var(--primary-color);
background: var(--card-bg);
border: 1px solid var(--border-color);
```

### Common Patterns

**Button**:
```html
<button class="btn btn-primary">Click me</button>
```

**Card**:
```html
<div class="section-card">Content</div>
```

**Badge**:
```html
<span class="badge badge-success">Success</span>
```

**Table**:
```html
<table class="analyses-table">
  <thead>...</thead>
  <tbody>...</tbody>
</table>
```

## 🔌 API Integration

### Making API Calls

**Using service functions**:
```javascript
import * as api from '@/services/api'

const result = await api.analyzeCode(code, language)
```

**Using fetch directly**:
```javascript
const response = await fetch('http://localhost:5000/api/endpoint', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify(data)
})
```

### Handling Responses

```javascript
try {
  const data = await api.analyzeCode(code, language)
  setResults(data)
} catch (error) {
  setError('Analysis failed: ' + error.message)
}
```

## 🐛 Troubleshooting

### Issue: "Cannot find module" errors

**Solution**: 
- Check file paths
- Verify imports use relative paths correctly
- Restart dev server

### Issue: API calls failing with CORS error

**Solution**:
- Ensure backend is running on port 5000
- Check backend CORS configuration
- Verify API_BASE_URL in config.js

### Issue: Styles not applying

**Solution**:
- Verify CSS file imports
- Check CSS selectors match HTML
- Clear browser cache
- Restart dev server

### Issue: Port 3000 already in use

**Solution**:
```bash
# Find process using port 3000
lsof -i :3000

# Kill process
kill -9 <PID>

# Or use different port
npm run dev -- --port 3001
```

## 📚 Documentation

- **README.md**: Project overview
- **STRUCTURE.md**: Detailed file structure
- **IMPLEMENTATION_GUIDE.md**: Development guidelines
- **API_DOCUMENTATION.md**: Backend API reference

## 🚀 Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Vercel
```bash
npm install -g vercel
vercel
```

### Deploy to Netlify
```bash
npm install -g netlify-cli
netlify deploy --prod --dir dist
```

## 💡 Tips & Tricks

### Using Browser DevTools
- Open: F12 or Cmd+Option+I
- React DevTools: Install browser extension
- Check Console for errors

### Debugging
```javascript
// Add breakpoint in code
debugger

// Log to console
console.log('Debug:', variable)

// Use React DevTools
// Inspect component state and props
```

### Hot Module Replacement (HMR)
- Changes auto-reload in browser
- State is preserved
- Only modified code is updated

## 🤝 Contributing

### Code Style
- Use camelCase for variables and functions
- Use PascalCase for components
- Keep lines under 80 characters
- Add comments for complex logic

### Before Committing
```bash
# Run linter
npm run lint

# Build to check for errors
npm run build

# Test in browser
npm run dev
```

## 📞 Support

### Getting Help
1. Check documentation files
2. Review component comments
3. Check browser console for errors
4. Review API responses in network tab

### Resources
- [React Documentation](https://react.dev)
- [Vite Documentation](https://vitejs.dev)
- [MDN Web Docs](https://developer.mozilla.org)

## ✨ Next Steps

1. **Understand the structure**: Read STRUCTURE.md
2. **Review components**: Check out existing components
3. **Make first change**: Try modifying a component
4. **Connect to API**: Implement backend integration
5. **Add features**: Build new components and pages

## 📋 Checklist

- [ ] Node.js installed (v16+)
- [ ] Dependencies installed (`npm install`)
- [ ] Dev server running (`npm run dev`)
- [ ] Browser open on localhost:3000
- [ ] No console errors
- [ ] API endpoint configured
- [ ] Ready to develop!

---

**Happy Coding! 🎉**

For questions, refer to the documentation files or check the code comments.