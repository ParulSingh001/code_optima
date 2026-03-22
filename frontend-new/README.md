# CodeOptima Frontend

A modern, responsive React-based frontend for the AI-powered code performance analysis and optimization system.

## 🚀 Features

- **Dashboard**: Overview of your analysis history and quick statistics
- **Code Analyzer**: Submit code for real-time analysis with multiple language support
- **Analysis History**: View and manage all your previous analyses
- **Detailed Analysis**: Deep dive into complexity metrics, issues, and AI suggestions
- **Modern UI**: Dark theme with gradient accents and smooth animations
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices

## 📁 Project Structure

```
src/
├── components/
│   ├── Header.jsx          # Top navigation bar
│   ├── Header.css
│   ├── Sidebar.jsx         # Side navigation menu
│   └── Sidebar.css
├── pages/
│   ├── Dashboard.jsx       # Main dashboard with stats and recent analyses
│   ├── CodeAnalyzer.jsx    # Code submission and analysis interface
│   ├── AnalysisHistory.jsx # History of all code analyses
│   └── AnalysisDetail.jsx  # Detailed analysis view with tabs
├── styles/
│   ├── pages.css           # Common page styles
│   ├── analyzer.css        # Code analyzer specific styles
│   ├── history.css         # Analysis history styles
│   └── analysis-detail.css # Analysis detail page styles
├── App.jsx                 # Main application component
├── App.css                 # Global application styles
├── index.css              # Root styles
└── main.jsx               # React DOM entry point
```

## 🎨 Design System

### Color Palette
- **Primary**: #6366f1 (Indigo)
- **Secondary**: #ec4899 (Pink)
- **Success**: #10b981 (Green)
- **Warning**: #f59e0b (Amber)
- **Danger**: #ef4444 (Red)
- **Dark BG**: #0f172a
- **Card BG**: #1e293b

### Typography
- **Font**: System font stack (-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto)
- **Code**: Monaco, Menlo, Ubuntu Mono, Consolas
- **Font Sizes**: Responsive from 0.75rem to 2rem

## 📄 Pages

### Dashboard
The landing page showing:
- Welcome section with call-to-action
- Quick statistics cards (Total analyses, Average complexity, Improvements)
- Recent analyses table
- Feature highlights

### Code Analyzer
The main analysis interface featuring:
- Code editor with language selection (Python, JavaScript, Java, C++, C)
- Real-time analysis results display
- Complexity metrics (Time & Space)
- Issue detection with severity levels
- AI optimization suggestions
- Algorithm pattern recognition

### Analysis History
A searchable/filterable history view with:
- Search functionality
- Filter options (All/Completed)
- Analysis cards displaying:
  - Algorithm name and language
  - Complexity metrics
  - Issue and suggestion counts
  - Timestamp
  - Quick action buttons

### Analysis Detail
Comprehensive analysis view with tabs:
- **Overview**: Quick stats, patterns, issues, AI suggestions
- **Static Analysis**: Code structure analysis results
- **Dynamic Analysis**: Runtime performance measurements
- **Source Code**: Original submitted code

## 🔧 Supported Languages

- Python
- JavaScript
- Java
- C++
- C

## 📡 API Integration

The frontend connects to the backend API at `http://localhost:5000`:

### Key Endpoints
- `POST /api/analyze` - Submit code for analysis
- `GET /api/history` - Fetch analysis history (to be implemented)
- `GET /api/analysis/:id` - Get detailed analysis (to be implemented)

## 🚀 Getting Started

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

The application will be available at `http://localhost:3000`

## 🎯 Current Features Status

### Implemented ✅
- Complete UI/UX design and layout
- Dashboard with mock data
- Code analyzer interface with mock analysis results
- Analysis history with search and filtering
- Detailed analysis view with tabs and mock data
- Responsive design for all screen sizes
- Dark theme with modern aesthetics
- Component-based architecture
- CSS styling with animations and transitions

### To Be Connected to Backend 🔄
- API integration for code analysis
- Backend analysis results display
- Analysis history persistence
- Database integration for storing analyses

### Future Enhancements 🚀
- Real-time code analysis with streaming results
- Performance graphs and visualizations
- Export analysis reports (PDF, JSON)
- Code comparison between multiple analyses
- User authentication and profiles
- Team collaboration features
- Advanced filtering and sorting
- Dark/Light theme toggle

## 🎨 Customization

### Changing Colors
Edit the CSS variables in `App.css`:
```css
:root {
  --primary-color: #6366f1;
  --secondary-color: #ec4899;
  /* ... other variables */
}
```

### Modifying Layouts
Each page has its own responsive grid system. Adjust breakpoints in the media queries:
```css
@media (max-width: 768px) {
  /* Tablet and mobile styles */
}
```

## 📱 Responsive Breakpoints

- **Desktop**: 1024px and above
- **Tablet**: 768px to 1023px
- **Mobile**: Below 768px

## 🔒 Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## 📦 Dependencies

- React 18.2.0
- Vite 5.0.8
- React DOM 18.2.0

## 🤝 Contributing

To contribute to the frontend:
1. Follow the existing code structure
2. Use the established component patterns
3. Maintain consistent styling with CSS variables
4. Ensure responsive design for all new components
5. Add comments for complex logic

## 📝 License

This project is part of CodeOptima - An AI-powered code analysis system.

## 🆘 Support

For issues or questions, please refer to the main CodeOptima documentation or contact the development team.