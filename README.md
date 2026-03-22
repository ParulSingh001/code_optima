# AI-Powered Code Complexity Analyzer & Optimization System

A comprehensive web application for analyzing code complexity, detecting performance bottlenecks, and providing AI-powered optimization suggestions.

## Features

✨ **Static Code Analysis**
- Time and Space Complexity Estimation
- Pattern Detection using AST
- Bottleneck Identification
- Optimization Suggestions

⚡ **Dynamic Code Analysis**
- Empirical complexity measurement
- Performance testing with varying input sizes
- Memory usage tracking
- Actual execution metrics

🤖 **AI-Powered Optimization**
- ML-based algorithm suggestions
- Data structure recommendations
- Custom optimization strategies
- Code quality improvements

📊 **Visualization**
- Performance graphs
- Complexity comparison charts
- Bottleneck severity indicators
- Interactive dashboards

## Project Structure

```
codeoptima/
├── backend/                 # Python Flask API
│   ├── app.py              # Main application entry
│   ├── config.py           # Configuration management
│   ├── requirements.txt    # Python dependencies
│   ├── analyzers/
│   │   ├── static_analyzer.py
│   │   ├── dynamic_analyzer.py
│   │   └── ai_optimizer.py
│   └── routes/
│       ├── analysis_routes.py
│       └── history_routes.py
│
├── frontend/               # React.js UI
│   ├── package.json
│   ├── public/
│   │   └── index.html
│   ├── src/
│   │   ├── App.js
│   │   ├── index.js
│   │   ├── components/
│   │   │   ├── CodeEditor.js
│   │   │   ├── ComplexityCard.js
│   │   │   ├── BottlenecksSection.js
│   │   │   ├── SuggestionsSection.js
│   │   │   ├── PerformanceGraph.js
│   │   │   ├── LoadingSpinner.js
│   │   │   ├── ErrorMessage.js
│   │   │   └── Navbar.js
│   │   ├── pages/
│   │   │   ├── HomePage.js
│   │   │   ├── AnalyzerPage.js
│   │   │   └── HistoryPage.js
│   │   ├── services/
│   │   │   └── api.js
│   │   └── store/
│   │       └── analysisStore.js
│   └── README.md
│
└── docs/                   # Documentation
    └── SETUP.md

```

## Tech Stack

### Backend
- **Framework**: Flask (Python)
- **Analysis**: AST, Regex Pattern Detection
- **Execution**: Subprocess with sandboxing
- **APIs**: OpenAI, Anthropic (for AI suggestions)
- **Database**: MongoDB (future)

### Frontend
- **Framework**: React 18
- **State Management**: Zustand
- **Styling**: CSS + Tailwind CSS
- **Charting**: Recharts, Chart.js
- **HTTP Client**: Axios
- **Icons**: Lucide React

## Quick Start

### Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cp .env.example .env

# Run the server
python app.py
```

Server will be available at `http://localhost:5000`

### Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Create .env file
echo "REACT_APP_API_URL=http://localhost:5000/api" > .env

# Start development server
npm start
```

App will open at `http://localhost:3000`

## Supported Languages

- **Python** - Full AST support
- **Java** - Regex-based analysis
- **C++** - Regex-based analysis

## API Endpoints

### Analysis
- **POST** `/api/analyze` - Analyze code for complexity
  ```json
  {
    "code": "your_code_here",
    "language": "python"
  }
  ```

### Languages
- **GET** `/api/languages` - Get supported languages

### History
- **GET** `/api/history` - Retrieve analysis history
- **GET** `/api/health` - Health check

## Usage Example

1. **Navigate to Analyzer Page**
2. **Paste Your Code** - Enter Python, Java, or C++ code
3. **Select Language** - Choose the appropriate language
4. **Click Analyze** - Run comprehensive analysis
5. **Review Results**:
   - Time & Space Complexity
   - Bottlenecks detected
   - AI Suggestions
   - Performance graphs
   - Data structure recommendations

## Environment Variables

### Backend (.env)
```
FLASK_ENV=development
FLASK_APP=app.py
SECRET_KEY=your-secret-key
OPENAI_API_KEY=your-openai-key
ANTHROPIC_API_KEY=your-anthropic-key
MONGODB_URI=mongodb://localhost:27017/codeoptima
PORT=5000
```

### Frontend (.env)
```
REACT_APP_API_URL=http://localhost:5000/api
```

## Future Enhancements

- [ ] MongoDB integration for persistence
- [ ] User authentication system
- [ ] OpenAI API integration for code generation
- [ ] Anthropic Claude integration
- [ ] Docker containerization
- [ ] Support for more languages (Go, Rust, etc.)
- [ ] Advanced metrics dashboard
- [ ] Code comparison tool
- [ ] Collaborative features
- [ ] Mobile app version

## Contributing

This is a Final Year Project. Contributions and suggestions are welcome!

## License

MIT License

## Author

Your Name - Final Year Project

---

**Note**: This system is designed for educational purposes and should be used carefully with untrusted code due to code execution capabilities.