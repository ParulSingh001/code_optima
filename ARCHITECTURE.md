# Architecture & Flow Diagrams

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                     CLIENT LAYER (Browser)                       │
│  ┌─────────────────────────────────────────────────────────┐   │
│  │  React Application (http://localhost:3000)              │   │
│  │  ┌──────────────┬──────────────┬──────────────┐         │   │
│  │  │ HomePage    │ AnalyzerPage │ HistoryPage │         │   │
│  │  └──────────────┴──────────────┴──────────────┘         │   │
│  │  ┌─────────────────────────────────────────────────┐   │   │
│  │  │  Zustand Store (Global State Management)        │   │   │
│  │  └─────────────────────────────────────────────────┘   │   │
│  └─────────────────────────────────────────────────────────┘   │
└──────────────────────┬────────────────────────────────────────┘
                       │
                   HTTP/REST
                    Axios
                       │
┌──────────────────────▼────────────────────────────────────────┐
│            APPLICATION LAYER (Flask API)                       │
│          (http://localhost:5000/api)                           │
│  ┌──────────────────────────────────────────────────────┐     │
│  │ API Routes                                           │     │
│  │ ├── POST   /analyze  → Analysis Controller         │     │
│  │ ├── GET    /languages                               │     │
│  │ ├── GET    /history                                │     │
│  │ └── GET    /health                                 │     │
│  └──────────────────────────────────────────────────────┘     │
│  ┌──────────────────────────────────────────────────────┐     │
│  │ Analysis Engine                                      │     │
│  │ ┌──────────────┐ ┌──────────────┐ ┌─────────────┐  │     │
│  │ │   Static     │ │   Dynamic    │ │   AI-Based  │  │     │
│  │ │ Analyzer     │ │ Analyzer     │ │ Optimizer   │  │     │
│  │ └──────────────┘ └──────────────┘ └─────────────┘  │     │
│  └──────────────────────────────────────────────────────┘     │
│  ┌──────────────────────────────────────────────────────┐     │
│  │ External Services (Future)                           │     │
│  │ ├── OpenAI API                                       │     │
│  │ ├── Anthropic Claude API                            │     │
│  │ └── MongoDB                                          │     │
│  └──────────────────────────────────────────────────────┘     │
└────────────────────────────────────────────────────────────────┘
```

---

## Data Flow Diagram

```
User Input
   │
   ▼
┌─────────────────────────────────────┐
│ CodeEditor Component                │
│ ├── Code text                       │
│ └── Language selection              │
└──────────────┬──────────────────────┘
               │
               ▼ (click Analyze)
        Store: analyzeCode()
               │
               ▼
        API Call: POST /api/analyze
               │
        ┌──────┴──────┐
        │             │
        ▼             ▼
   ┌─────────────┐ ┌─────────────────┐
   │   Static    │ │    Dynamic      │
   │ Analyzer    │ │  Analyzer       │
   │             │ │                 │
   │ ├─ AST      │ │ ├─ Execute      │
   │ ├─ Pattern  │ │ ├─ Measure      │
   │ ├─ Metrics  │ │ └─ Empirical    │
   │ └─ Issues   │ │    Complexity   │
   └────┬────────┘ └────────┬────────┘
        │                    │
        └──────────┬─────────┘
                   │
                   ▼
        ┌──────────────────────┐
        │   AI Optimizer       │
        │ ├─ Suggestions       │
        │ ├─ Data Structures   │
        │ └─ Recommendations   │
        └──────────┬───────────┘
                   │
                   ▼
        ┌──────────────────────┐
        │  JSON Response       │
        │ ├─ Complexity        │
        │ ├─ Bottlenecks       │
        │ ├─ Suggestions       │
        │ └─ Performance Data   │
        └──────────┬───────────┘
                   │
                   ▼ (HTTP Response)
        Results Stored in
        Zustand State
                   │
                   ▼
    ┌──────────────────────────────┐
    │ Render Results Components    │
    │ ├─ ComplexityCard            │
    │ ├─ BottlenecksSection        │
    │ ├─ SuggestionsSection        │
    │ ├─ PerformanceGraph          │
    │ └─ Recommendations           │
    └──────────────────────────────┘
                   │
                   ▼
            Display to User
```

---

## Component Hierarchy

```
App (Router)
├── Navbar
│   ├── Logo
│   ├── Home Link
│   ├── Analyzer Link
│   └── History Link
│
├── HomePage
│   ├── Hero Section
│   ├── Features Grid
│   │   ├── FeatureCard (4x)
│   │   └── Icons
│   ├── How It Works Steps
│   └── Supported Languages
│
├── AnalyzerPage
│   ├── Left Panel
│   │   ├── Language Selector
│   │   ├── CodeEditor
│   │   └── Button Group (Analyze/Reset)
│   │
│   └── Right Panel
│       ├── LoadingSpinner (when loading)
│       └── Results Container (when done)
│           ├── ComplexityCard (3x)
│           ├── PerformanceGraph
│           ├── BottlenecksSection
│           ├── SuggestionsSection
│           └── Recommendations Section
│
└── HistoryPage
    ├── History Header
    └── History List
        └── HistoryItem (repeated)
            ├── Item Header
            ├── Code Preview
            └── Results Summary
```

---

## Analysis Process Flow

```
START
  │
  ▼
┌────────────────────────────┐
│ Input Code & Language      │
└─────────────┬──────────────┘
              │
              ▼
        ┌──────────────┐
        │ Parse Code   │
        │ (AST/Regex)  │
        └────┬─────────┘
             │
             ▼
    ┌─────────────────────────────┐
    │  STATIC ANALYSIS            │
    │  └─ Analyze patterns        │
    │  └─ Count nested loops      │
    │  └─ Detect recursion        │
    │  └─ Find bottlenecks        │
    │  └─ Generate suggestions    │
    └────┬────────────────────────┘
         │
         ▼
    ┌─────────────────────────────┐
    │ DYNAMIC ANALYSIS            │
    │ └─ Generate test cases      │
    │ └─ Execute code             │
    │ └─ Measure execution time   │
    │ └─ Track memory usage       │
    │ └─ Calculate empirical O()  │
    └────┬────────────────────────┘
         │
         ▼
    ┌─────────────────────────────┐
    │ AI OPTIMIZATION             │
    │ └─ Generate suggestions     │
    │ └─ Recommend data structures│
    │ └─ Provide improvements     │
    └────┬────────────────────────┘
         │
         ▼
    ┌─────────────────────────────┐
    │ Compile Results             │
    │ └─ Time Complexity          │
    │ └─ Space Complexity         │
    │ └─ Bottlenecks List         │
    │ └─ Performance Metrics      │
    │ └─ Suggestions              │
    │ └─ Recommendations          │
    └────┬────────────────────────┘
         │
         ▼
    ┌─────────────────────────────┐
    │ Return JSON Response        │
    └────┬────────────────────────┘
         │
         ▼
    Display Results to User
         │
         ▼
        END
```

---

## State Management Flow (Zustand)

```
useAnalysisStore
│
├── STATE
│   ├── code: string
│   ├── language: string
│   ├── isLoading: boolean
│   ├── analysisResults: object
│   ├── error: string
│   └── analysisHistory: array
│
├── SETTERS
│   ├── setCode(code)
│   ├── setLanguage(language)
│   ├── setLoading(boolean)
│   ├── setAnalysisResults(results)
│   ├── setError(error)
│   └── setAnalysisHistory(history)
│
└── ACTIONS
    ├── analyzeCode(code, language)
    │   ├─ Validate input
    │   ├─ Call API
    │   ├─ Update results
    │   ├─ Add to history
    │   └─ Handle errors
    ├── clearResults()
    └── clearAll()
```

---

## Request/Response Flow

```
CLIENT REQUEST
│
├── Method: POST
├── Path: /api/analyze
├── Headers: Content-Type: application/json
│
└── Body:
    {
      "code": "def hello():\n    print('Hello')",
      "language": "python"
    }

       ▼

SERVER PROCESSING
│
├─ Receive request
├─ Validate input
├─ Run Static Analysis
├─ Run Dynamic Analysis
├─ Generate AI Suggestions
└─ Compile results

       ▼

SERVER RESPONSE
│
├── Status: 200
├── Headers: Content-Type: application/json
│
└── Body:
    {
      "status": "success",
      "static_analysis": {
        "time_complexity": {...},
        "space_complexity": {...},
        "bottlenecks": [...],
        "suggestions": [...]
      },
      "dynamic_analysis": {
        "test_results": [...],
        "empirical_complexity": "O(1)"
      },
      "ai_suggestions": [...],
      "data_structure_recommendations": [...]
    }

       ▼

CLIENT UPDATE
│
├─ Store response in Zustand
├─ Stop loading spinner
├─ Render results components
└─ Display to user
```

---

## Error Handling Flow

```
User Action
   │
   ▼
Try to Analyze
   │
   ├─ NO ERROR ─────► Process normally
   │                     │
   │                     ▼
   │                 Display Results
   │
   └─ ERROR ─────► Set error in store
                     │
                     ▼
                  ErrorMessage Component
                  shows error to user
                     │
                     ▼
                  User can dismiss
                  and retry
```

---

## File Organization

```
Frontend Files (33 total)
├── Config Files (4)
│   ├── package.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   └── tsconfig.json
├── Entry Point (2)
│   ├── public/index.html
│   └── src/index.js
├── Main App (2)
│   ├── src/App.js
│   └── src/App.css
├── Global Styles (1)
│   └── src/index.css
├── Components (16 files)
│   ├── 8 Component JS files
│   └── 8 Component CSS files
├── Pages (6 files)
│   ├── 3 Page JS files
│   └── 3 Page CSS files
├── Services (1)
│   └── api.js
├── Store (1)
│   └── analysisStore.js
└── Docs (1)
    └── README.md

Backend Files (9 total)
├── App Files (2)
│   ├── app.py
│   └── config.py
├── Analyzers (4 files)
│   ├── __init__.py
│   ├── static_analyzer.py
│   ├── dynamic_analyzer.py
│   └── ai_optimizer.py
├── Routes (3 files)
│   ├── __init__.py
│   ├── analysis_routes.py
│   └── history_routes.py
└── Config Files (2)
    ├── requirements.txt
    └── .env.example
```

---

## Development Workflow

```
1. Start Backend
   └─ python app.py
      └─ Runs on http://localhost:5000

2. Start Frontend
   └─ npm start
      └─ Runs on http://localhost:3000

3. Make Changes
   ├─ Edit Backend files
   │  └─ Server auto-reloads
   │
   └─ Edit Frontend files
      └─ Browser auto-refreshes

4. Test Features
   └─ Open http://localhost:3000
      ├─ Navigate pages
      ├─ Analyze code
      ├─ View results
      └─ Check console for errors

5. Debug
   ├─ Browser DevTools (F12)
   │  └─ Check network requests
   │  └─ View console errors
   │
   └─ Backend console
      └─ View API logs
```

---

This architecture is designed to be:
- ✅ **Scalable** - Easy to add new features
- ✅ **Maintainable** - Clear separation of concerns
- ✅ **Testable** - Independent components
- ✅ **Performant** - Efficient data flow
- ✅ **Secure** - Input validation and error handling
