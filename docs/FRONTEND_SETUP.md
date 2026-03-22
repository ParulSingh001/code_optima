# Frontend Setup Guide

## Prerequisites

- Node.js 16.x or higher
- npm 8.x or higher
- Modern web browser

## Installation Steps

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Configure Environment

Create a `.env` file in the frontend directory:

```env
REACT_APP_API_URL=http://localhost:5000/api
```

### 3. Start Development Server

```bash
npm start
```

The app will automatically open at `http://localhost:3000`

## Available Scripts

### Development
```bash
npm start
```
Runs the app in development mode with hot reload.

### Production Build
```bash
npm run build
```
Creates optimized production build in `build/` folder.

### Testing
```bash
npm test
```
Runs tests in interactive watch mode.

## Project Structure

```
frontend/
├── public/
│   └── index.html           # Main HTML file
├── src/
│   ├── index.js             # React entry point
│   ├── index.css            # Global styles
│   ├── App.js               # Main App component
│   ├── App.css              # App styles
│   ├── components/
│   │   ├── Navbar.js        # Navigation bar
│   │   ├── CodeEditor.js    # Code input editor
│   │   ├── ComplexityCard.js
│   │   ├── BottlenecksSection.js
│   │   ├── SuggestionsSection.js
│   │   ├── PerformanceGraph.js
│   │   ├── LoadingSpinner.js
│   │   ├── ErrorMessage.js
│   │   └── (CSS files)
│   ├── pages/
│   │   ├── HomePage.js      # Landing page
│   │   ├── AnalyzerPage.js  # Main analyzer
│   │   ├── HistoryPage.js   # History view
│   │   └── (CSS files)
│   ├── services/
│   │   └── api.js           # API client
│   ├── store/
│   │   └── analysisStore.js # Zustand state
│   └── utils/
│       └── helpers.js       # Utility functions
├── package.json
├── tailwind.config.js       # Tailwind configuration
├── postcss.config.js        # PostCSS configuration
└── README.md
```

## Features

### Pages

#### 1. HomePage
- Hero section with CTA
- Features showcase
- How it works steps
- Supported languages
- Interactive animations

#### 2. AnalyzerPage
- Split-panel layout
- Live code editor
- Language selector
- Real-time analysis results
- Complexity cards
- Performance graphs
- Bottleneck visualization
- Optimization suggestions
- Data structure recommendations

#### 3. HistoryPage
- Analysis history list
- Code preview
- Results summary
- Delete history items

### Components

#### CodeEditor
- Syntax highlighting (using react-syntax-highlighter)
- Copy to clipboard
- Read-only mode for display
- Language support indicator

#### ComplexityCard
- Visual complexity display
- Confidence score
- Additional metrics
- Hover effects

#### BottlenecksSection
- Severity indicators
- Line numbers
- Detailed messages
- Color-coded severity levels

#### SuggestionsSection
- Static analysis suggestions
- AI-powered suggestions
- Priority levels
- Category badges

#### PerformanceGraph
- Recharts line graph
- Interactive tooltips
- Performance statistics
- Input size correlation

#### LoadingSpinner
- Animated loading state
- Contextual messages
- Custom icons

#### ErrorMessage
- Error display with icon
- Dismissible alerts
- Animated appearance

### State Management (Zustand)

```javascript
useAnalysisStore
├── State:
│   ├── code
│   ├── language
│   ├── isLoading
│   ├── analysisResults
│   ├── error
│   └── analysisHistory
└── Actions:
    ├── setCode
    ├── setLanguage
    ├── analyzeCode
    ├── clearResults
    └── clearAll
```

## Styling

### CSS Architecture
- Component-scoped CSS
- Consistent naming conventions
- Mobile-responsive design
- Gradient backgrounds
- Smooth animations and transitions

### Tailwind CSS
- Utility-first approach
- Custom configuration for branding
- Dark mode support (ready)
- Responsive design helpers

### Color Scheme
- Primary: `#667eea` (Purple Blue)
- Secondary: `#764ba2` (Deep Purple)
- Accent: Complementary colors for severity indicators
- Backgrounds: Gradient overlays

## API Integration

### API Client (axios)
```javascript
// Usage in components
import { analyzeCode } from '../services/api';

const results = await analyzeCode(code, language);
```

### Interceptors
- Request interceptor: Adds headers
- Response interceptor: Handles errors
- Automatic error logging

## Performance Optimizations

- Code splitting with React Router
- Lazy loading of components
- Memoization where needed
- Efficient re-renders with Zustand
- Optimized charts with Recharts

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Troubleshooting

### Port 3000 Already in Use
```bash
# Change port
PORT=3001 npm start

# Or find and kill the process
lsof -i :3000
kill -9 <PID>
```

### API Connection Issues
1. Verify backend is running on `http://localhost:5000`
2. Check `.env` file has correct `REACT_APP_API_URL`
3. Check CORS headers in backend
4. Open browser DevTools to see network errors

### Build Issues
```bash
# Clear cache and reinstall
rm -rf node_modules package-lock.json
npm install
npm start
```

### Dependencies Conflicts
```bash
npm update
npm install --legacy-peer-deps
```

## Deployment

### Build for Production
```bash
npm run build
```

### Deploy to Vercel
```bash
npm i -g vercel
vercel
```

### Deploy to Netlify
```bash
# Build first
npm run build

# Drag and drop 'build' folder to Netlify
# Or use Netlify CLI:
npm i -g netlify-cli
netlify deploy
```

### Environment Variables for Production
Update `.env.production`:
```env
REACT_APP_API_URL=https://your-api-domain.com/api
```

## Development Tips

### Adding New Components
1. Create component file in `components/`
2. Create corresponding CSS file
3. Export from component
4. Import and use in pages

### Adding New Pages
1. Create page file in `pages/`
2. Create corresponding CSS file
3. Add route in `App.js`
4. Update Navbar navigation

### State Management
- Use `useAnalysisStore()` hook in components
- Keep API calls in thunks
- Update UI via store subscriptions

### Debugging
```javascript
// Log store state
import { useAnalysisStore } from '../store/analysisStore';

const store = useAnalysisStore();
console.log(store); // See entire state
```

---

For more information, see the main [README.md](../README.md)
