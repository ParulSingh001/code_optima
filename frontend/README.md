# CodeOptima Frontend

A modern React application built with Vite and Tailwind CSS for code analysis and optimization.

## Features

- ⚡ Lightning-fast code analysis
- 🎯 Time and Space complexity analysis
- 📊 Performance metrics visualization
- 💡 AI-powered optimization suggestions
- 📱 Fully responsive design
- 🎨 Beautiful UI with Tailwind CSS

## Tech Stack

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **Tailwind CSS** - Utility-first CSS framework
- **React Router** - Client-side routing
- **Zustand** - State management
- **PostCSS** - CSS processing

## Getting Started

### Prerequisites

- Node.js 16+ 
- npm or yarn

### Installation

1. Clone the repository
```bash
git clone <repository-url>
cd frontend
```

2. Install dependencies
```bash
npm install
```

3. Create environment file
```bash
cp .env.example .env
```

4. Update `.env` with your API endpoint
```
VITE_API_URL=http://localhost:5000/api
```

### Development

Start the development server:
```bash
npm run dev
```

The app will open at `http://localhost:3000`

### Build

Build for production:
```bash
npm run build
```

Preview production build:
```bash
npm run preview
```

## Project Structure

```
src/
├── components/          # Reusable React components
│   ├── Navbar.js
│   ├── CodeEditor.js
│   ├── ComplexityCard.js
│   ├── ErrorMessage.js
│   ├── LoadingSpinner.js
│   ├── PerformanceGraph.js
│   ├── BottlenecksSection.js
│   └── SuggestionsSection.js
├── pages/              # Page components
│   ├── HomePage.js
│   ├── AnalyzerPage.js
│   ├── HistoryPage.js
│   └── SaaSLandingPage.js
├── services/           # API services
│   └── api.js
├── store/              # Zustand state management
│   └── analysisStore.js
├── App.jsx             # Root component
├── main.jsx            # Entry point
└── index.css           # Global styles with Tailwind
```

## Available Routes

- `/` - SaaS Landing Page
- `/home` - Home Page
- `/analyzer` - Code Analyzer
- `/history` - Analysis History

## API Integration

The application expects the following API endpoints:

### POST `/api/analyze`
Analyzes code and returns complexity metrics.

**Request:**
```json
{
  "code": "your code here",
  "language": "python"
}
```

**Response:**
```json
{
  "timeComplexity": "O(n)",
  "timeComplexityLevel": "medium",
  "spaceComplexity": "O(1)",
  "spaceComplexityLevel": "low",
  "metrics": [],
  "bottlenecks": [],
  "suggestions": []
}
```

### GET `/api/history`
Retrieves analysis history.

## Styling

This project uses **Tailwind CSS** for all styling. Component styles are defined using Tailwind utility classes directly in JSX.

To customize Tailwind, edit `tailwind.config.js`.

## Environment Variables

- `VITE_API_URL` - Backend API base URL (default: `http://localhost:5000/api`)

## License

MIT License
