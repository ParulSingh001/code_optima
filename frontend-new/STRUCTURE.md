# Project Structure Documentation

## Directory Hierarchy

```
frontend-new/
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── Header.jsx
│   │   ├── Header.css
│   │   ├── Sidebar.jsx
│   │   └── Sidebar.css
│   ├── pages/               # Full page components
│   │   ├── Dashboard.jsx
│   │   ├── CodeAnalyzer.jsx
│   │   ├── AnalysisHistory.jsx
│   │   └── AnalysisDetail.jsx
│   ├── styles/              # Page-specific styles
│   │   ├── pages.css
│   │   ├── analyzer.css
│   │   ├── history.css
│   │   └── analysis-detail.css
│   ├── services/            # API and external services
│   │   └── api.js
│   ├── hooks/               # Custom React hooks
│   │   └── useHooks.js
│   ├── constants/           # Application constants
│   │   └── config.js
│   ├── utils/               # Helper functions
│   │   └── helpers.js
│   ├── assets/              # Static assets
│   │   ├── hero.png
│   │   ├── react.svg
│   │   └── vite.svg
│   ├── App.jsx              # Main application component
│   ├── App.css              # Global styles
│   ├── index.css            # Root styles
│   └── main.jsx             # React DOM entry point
├── .gitignore
├── eslint.config.js
├── index.html
├── package.json
├── vite.config.js
├── README.md                # Project overview
├── IMPLEMENTATION_GUIDE.md  # Development guide
└── STRUCTURE.md             # This file
```

## File Purposes

### `/src/components/`
Contains reusable UI components used across multiple pages.

- **Header.jsx**: Top navigation bar with logo and profile menu
- **Sidebar.jsx**: Side navigation menu with page links

### `/src/pages/`
Full-page components representing different routes in the application.

- **Dashboard.jsx**: Home page with statistics and recent analyses
- **CodeAnalyzer.jsx**: Main code submission and analysis interface
- **AnalysisHistory.jsx**: View and manage analysis history
- **AnalysisDetail.jsx**: Detailed view of a specific analysis

### `/src/styles/`
CSS files organized by functionality and page.

- **pages.css**: Common styles shared across all pages
- **analyzer.css**: Specific styles for code analyzer page
- **history.css**: Specific styles for analysis history page
- **analysis-detail.css**: Specific styles for analysis detail page

### `/src/services/`
API communication and external service integration.

- **api.js**: Handles all backend API calls with error handling

### `/src/hooks/`
Custom React hooks for reusable stateful logic.

- **useHooks.js**: Collection of custom hooks (useAsync, useFetch, etc.)

### `/src/constants/`
Centralized configuration and constant values.

- **config.js**: API URLs, language lists, status codes, error messages

### `/src/utils/`
Pure utility functions without side effects.

- **helpers.js**: Date formatting, validation, complexity analysis, etc.

## Component Architecture

### Prop Flow

```
App (State Management)
  ↓
Header (Props: toggleSidebar, sidebarOpen)
Sidebar (Props: isOpen, currentPage, navigateTo)
MainContent
  ├─→ Dashboard (Props: navigateTo)
  ├─→ CodeAnalyzer (Props: navigateTo)
  ├─→ AnalysisHistory (Props: navigateTo)
  └─→ AnalysisDetail (Props: analysisId, navigateTo)
```

### State Management Strategy

**Current Approach**: React hooks with local component state

```javascript
// App.jsx - Main state
const [currentPage, setCurrentPage] = useState('dashboard')
const [selectedAnalysisId, setSelectedAnalysisId] = useState(null)
const [sidebarOpen, setSidebarOpen] = useState(true)

// Pages manage their own state
const [code, setCode] = useState('')
const [results, setResults] = useState(null)
const [loading, setLoading] = useState(false)
```

**Future Approach**: Context API or Redux for global state

```javascript
// Would require:
// - Context provider in App.jsx
// - useContext hooks in components
// - Centralized state management
```

## Styling Approach

### CSS Variables (Dark Theme)

Located in `App.css`:
```css
:root {
  --primary-color: #6366f1;
  --secondary-color: #ec4899;
  --success-color: #10b981;
  --warning-color: #f59e0b;
  --danger-color: #ef4444;
  --dark-bg: #0f172a;
  --card-bg: #1e293b;
  --border-color: #334155;
  --text-light: #e2e8f0;
  --text-muted: #94a3b8;
  --hover-bg: #1e293b;
}
```

### Responsive Breakpoints

```css
/* Desktop */
@media (min-width: 1024px) { ... }

/* Tablet */
@media (max-width: 1023px) { ... }

/* Mobile */
@media (max-width: 767px) { ... }
```

### CSS Organization

- **Reset & Variables**: `App.css`
- **Common Patterns**: `pages.css` (buttons, badges, tables)
- **Component-Specific**: `Header.css`, `Sidebar.css`
- **Page-Specific**: `analyzer.css`, `history.css`, `analysis-detail.css`

## API Integration

### Base Configuration

```javascript
// constants/config.js
export const API_BASE_URL = 'http://localhost:5000/api'

// services/api.js
const response = await fetch(`${API_BASE_URL}/endpoint`, options)
```

### Available Endpoints

| Method | Endpoint | Purpose |
|--------|----------|---------|
| POST | `/analyze` | Analyze source code |
| GET | `/history` | Fetch analysis history |
| GET | `/analysis/:id` | Get detailed analysis |
| GET | `/stats` | Get dashboard statistics |
| DELETE | `/analysis/:id` | Delete analysis |

### Error Handling

```javascript
try {
  const response = await fetch(url)
  if (!response.ok) throw new Error()
  return await response.json()
} catch (error) {
  setError(getErrorMessage(error))
}
```

## Data Flow

### Code Analysis Flow

```
User Input (Code)
  ↓
CodeAnalyzer.jsx
  ↓
api.js (analyzeCode)
  ↓
Backend /analyze
  ↓
Backend Response
  ↓
setAnalysisResult(data)
  ↓
UI Re-render with results
  ↓
Display complexity, issues, suggestions
```

### Page Navigation Flow

```
User clicks nav link
  ↓
Sidebar.jsx onClick
  ↓
navigateTo(pageId)
  ↓
App.jsx setCurrentPage
  ↓
renderPage() selects component
  ↓
Component mounts with props
```

## Performance Optimizations

### Implemented

1. **Code Splitting**: Each page is a separate component
2. **Lazy Loading**: Pages can be lazy-loaded with React.lazy()
3. **Memoization**: Results prevent unnecessary re-renders
4. **Debouncing**: Search and filter operations debounced
5. **CSS Variables**: Reduced duplication and faster parsing

### Recommendations

1. **Image Optimization**: Compress SVGs and use optimal formats
2. **Bundle Analysis**: Use `vite-plugin-visualizer`
3. **Caching**: Implement service workers for offline support
4. **Code Splitting**: Use route-based code splitting
5. **Minification**: Handled automatically by Vite

## Testing Structure (Future)

```
tests/
├── unit/
│   ├── hooks/
│   ├── utils/
│   └── services/
├── components/
│   ├── Header.test.jsx
│   └── Sidebar.test.jsx
├── pages/
│   ├── Dashboard.test.jsx
│   ├── CodeAnalyzer.test.jsx
│   └── AnalysisHistory.test.jsx
└── e2e/
    ├── analyze.cy.js
    └── navigation.cy.js
```

## Configuration Files

### vite.config.js
- React plugin
- Development server port (3000)
- API proxy configuration

### package.json
- Dependencies: react, react-dom
- Dev dependencies: vite, eslint, @vitejs/plugin-react
- Scripts: dev, build, lint, preview

### .eslintrc.cjs
- Code style rules
- React and React hooks rules
- Configured to work with Vite

### .gitignore
- Excludes node_modules, dist, .env
- Prevents committing sensitive data

## Environment Variables

Create `.env.local` for local development:

```env
VITE_API_URL=http://localhost:5000/api
VITE_APP_ENV=development
VITE_ENABLE_ANALYTICS=false
```

Access in code:
```javascript
import.meta.env.VITE_API_URL
```

## Development Workflow

### 1. Component Development

```
1. Create component file in appropriate directory
2. Create corresponding CSS file
3. Add necessary imports and props
4. Implement component logic
5. Test component in isolation
6. Integrate with parent component
```

### 2. Feature Development

```
1. Plan API requirements
2. Create/update service functions
3. Add error handling
4. Create UI components
5. Connect components to services
6. Handle loading/error states
7. Test complete feature flow
```

### 3. Styling Process

```
1. Use CSS variables for colors
2. Follow responsive design pattern
3. Test on multiple screen sizes
4. Optimize for performance
5. Add smooth transitions
6. Test accessibility
```

## Common Patterns

### Fetch and Display Data

```javascript
useEffect(() => {
  const fetchData = async () => {
    setLoading(true)
    try {
      const data = await api.fetchData()
      setData(data)
    } catch (error) {
      setError(error.message)
    } finally {
      setLoading(false)
    }
  }
  
  fetchData()
}, [])

// Render
if (loading) return <LoadingSpinner />
if (error) return <ErrorMessage error={error} />
return <DataDisplay data={data} />
```

### Form Handling

```javascript
const [value, setValue] = useState('')
const [error, setError] = useState('')

const handleChange = (e) => setValue(e.target.value)
const handleSubmit = async (e) => {
  e.preventDefault()
  if (!validate(value)) {
    setError('Invalid input')
    return
  }
  await submit(value)
}
```

### Navigation

```javascript
const navigateTo = (page, id = null) => {
  setCurrentPage(page)
  if (id) setSelectedId(id)
}

// Usage
<button onClick={() => navigateTo('detail', 123)}>View Detail</button>
```

## Best Practices

1. **Component Organization**
   - One component per file
   - Co-locate component with its CSS
   - Keep components focused and single-purpose

2. **State Management**
   - Lift state up when needed
   - Avoid prop drilling (use Context if > 2 levels)
   - Use custom hooks for complex logic

3. **API Integration**
   - Use service functions in separate file
   - Handle errors consistently
   - Implement loading states
   - Validate responses

4. **Code Quality**
   - Use meaningful variable names
   - Write comments for complex logic
   - Keep functions small (< 50 lines)
   - Reuse functions and components

5. **Performance**
   - Avoid inline functions in JSX
   - Memoize expensive computations
   - Debounce event handlers
   - Lazy load heavy components

6. **Accessibility**
   - Use semantic HTML
   - Add ARIA labels
   - Support keyboard navigation
   - Test with screen readers

## Deployment Considerations

### Build Process
```bash
npm run build  # Creates optimized production build
```

### Environment Configuration
```bash
# Production
VITE_API_URL=https://api.codeoptima.com

# Staging
VITE_API_URL=https://staging-api.codeoptima.com
```

### Performance Targets
- Lighthouse Score: > 90
- First Contentful Paint: < 2s
- Bundle Size: < 200KB (gzipped)

---

**Last Updated**: 2024
**Maintained By**: Development Team