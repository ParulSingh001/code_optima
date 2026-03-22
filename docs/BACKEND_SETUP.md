# Backend Setup Guide

## Prerequisites

- Python 3.8+
- pip (Python package manager)
- Virtual environment (recommended)

## Installation Steps

### 1. Create Virtual Environment

```bash
# Windows
python -m venv venv
venv\Scripts\activate

# macOS/Linux
python3 -m venv venv
source venv/bin/activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Configure Environment

Create a `.env` file in the backend directory:

```env
FLASK_ENV=development
FLASK_APP=app.py
SECRET_KEY=your-super-secret-key-change-this
OPENAI_API_KEY=sk-...
ANTHROPIC_API_KEY=sk-ant-...
MONGODB_URI=mongodb://localhost:27017/codeoptima
PORT=5000
```

### 4. Run the Server

```bash
python app.py
```

You should see:
```
 * Running on http://127.0.0.1:5000
```

## API Documentation

### POST /api/analyze

Analyzes code for complexity and optimization.

**Request:**
```json
{
  "code": "def fibonacci(n):\n    if n <= 1:\n        return n\n    return fibonacci(n-1) + fibonacci(n-2)",
  "language": "python"
}
```

**Response:**
```json
{
  "status": "success",
  "static_analysis": {
    "time_complexity": {
      "estimated_complexity": "O(2^n)",
      "nested_loops": 0,
      "has_recursion": true,
      "recursive_depth": 1,
      "confidence": 0.75
    },
    "space_complexity": {
      "estimated_complexity": "O(n)",
      "variable_count": 1,
      "data_structures": 0
    },
    "bottlenecks": [
      {
        "type": "recursive_call",
        "line": 4,
        "severity": "high",
        "message": "Exponential recursion detected"
      }
    ],
    "suggestions": [
      "Consider using memoization or dynamic programming for recursive calls",
      "Use hash tables or binary search for faster lookups"
    ]
  },
  "dynamic_analysis": {
    "test_results": [
      {
        "input_size": 10,
        "execution_time": 0.001234,
        "memory_peak_mb": 2.5,
        "success": true,
        "error": null
      }
    ],
    "empirical_complexity": "O(2^n)"
  },
  "ai_suggestions": [
    {
      "priority": "high",
      "suggestion": "Your code has exponential complexity. Consider using: Memoization, Dynamic programming approaches",
      "category": "algorithm"
    }
  ],
  "data_structure_recommendations": []
}
```

### GET /api/languages

Returns supported programming languages.

**Response:**
```json
{
  "languages": ["python", "java", "cpp"],
  "status": "success"
}
```

### GET /api/history

Returns user's analysis history.

**Response:**
```json
{
  "status": "success",
  "analyses": []
}
```

### GET /api/health

Health check endpoint.

**Response:**
```json
{
  "status": "healthy",
  "service": "Code Complexity Analyzer API",
  "version": "1.0.0"
}
```

## Project Structure

```
backend/
├── app.py                    # Application entry point
├── config.py                 # Configuration management
├── requirements.txt          # Dependencies
├── .env                      # Environment variables
├── analyzers/
│   ├── __init__.py
│   ├── static_analyzer.py   # Static analysis using AST
│   ├── dynamic_analyzer.py  # Dynamic execution analysis
│   └── ai_optimizer.py      # AI-based optimization
├── routes/
│   ├── __init__.py
│   ├── analysis_routes.py   # Analysis endpoints
│   └── history_routes.py    # History endpoints
├── models/                   # Database models (future)
└── utils/                    # Utility functions
```

## Troubleshooting

### Port Already in Use
```bash
# Find process using port 5000
lsof -i :5000

# Kill the process
kill -9 <PID>
```

### Virtual Environment Not Activating
```bash
# Ensure you're in the backend directory
cd backend

# Try alternative activation
python -m venv venv
python -m venv.scripts.activate  # Windows
```

### ModuleNotFoundError
```bash
# Reinstall dependencies
pip install --upgrade pip
pip install -r requirements.txt --force-reinstall
```

## Development

### Adding New Analyzers

1. Create new file in `analyzers/`
2. Implement analyzer class
3. Import in `app.py`
4. Add route in appropriate `routes/` file

### Adding New API Endpoints

1. Create new route file in `routes/`
2. Define Blueprint
3. Import and register in `app.py`

## Performance Tips

- Use virtualized environments for code execution
- Implement result caching for repeated analyses
- Consider async operations for long-running tasks
- Monitor memory usage during dynamic analysis

---

For more information, see the main [README.md](../README.md)
