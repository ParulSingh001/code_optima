# CodeOptima

A full-stack web app that estimates the **time and space complexity** of Python, Java and C++ code, checks the estimate by **running Python code on growing inputs**, and gives **AI-powered optimization suggestions**. Every analysis is saved to a database so it can be searched and revisited later.

**Stack:** React 18 + Vite · Python + Flask (REST API) · SQLite · Gemini / OpenRouter (free tiers) · pytest

---

## Why I built it

While practising DSA I often guessed the complexity of my own solutions, and sometimes guessed wrong. Online judges say "Time Limit Exceeded" but not *why*. CodeOptima explains it: which loop or recursive call makes the code slow, what its Big-O is, how its running time actually grows, and how to improve it.

## Features

- **Static analysis** (Python, Java, C++): Big-O time and space estimate, with the reasons behind it and line-numbered bottlenecks (nested loops, exponential recursion, `list.pop(0)`).
- **Runtime measurement** (Python): runs the code in a separate, time-limited process for n = 8, 16, 32, … up to 65,536 and fits the growth rate. Results are shown on a chart.
- **AI suggestions**: Gemini first, then OpenRouter. If no AI provider answers, the app shows rule-based suggestions instead of failing.
- **History & dashboard**: analyses are stored in SQLite. You can search, filter by language, view details, delete, and see usage stats.

## Architecture

```
React (Vite, :3000)                       Flask API (127.0.0.1:5000)
┌────────────────────────┐   /api/*    ┌──────────────────────────────────────┐
│ Dashboard · Analyzer   │ ──────────▶ │ routes/analysis_routes.py            │
│ History · Detail       │ Vite proxy  │   /analyze → static_analyzer.py      │
│ services/api.js        │             │   /dynamic → dynamic_analyzer.py ──▶ child Python process
└────────────────────────┘             │   /ai      → ai_optimizer.py         │
                                       │                └▶ llm_client.py ──▶ Gemini → OpenRouter
                                       │ routes/history_routes.py             │
                                       │   /history, /stats                   │
                                       │ database.py ──▶ SQLite               │
                                       └──────────────────────────────────────┘
```

Analysis runs as **three separate requests**. The static result comes back in milliseconds. Runtime measurement and AI suggestions can take several seconds each, so they load in their own tabs, and if one of them fails the rest of the result is still shown.

## How it works

### 1. Static analysis: [`static_analyzer.py`](backend/analyzers/static_analyzer.py)
- **Python** code is parsed into an abstract syntax tree with the built-in `ast` module, and a single tree walk computes time and space together.
  - Each loop contributes a factor: **n** (iterating over input), **log n** (range halved each step, e.g. binary search) or **1** (constant bound). Nested factors multiply.
  - Recursion is classified by the number of recursive calls on one execution path, how the argument shrinks (`n-1` vs `n/2`), and whether it is memoized: Fibonacci-style recursion is O(2ⁿ), merge-sort-style is O(n log n), recursive binary search is O(log n).
- **Java / C++** use a lighter pattern scan: comments and strings are blanked out first, then loops are found and their nesting is measured by matching braces. The result is marked `pattern-scan` so it is clear it is an estimate.

### 2. Runtime measurement: [`dynamic_analyzer.py`](backend/analyzers/dynamic_analyzer.py)
1. Detects how the code takes input: a `solve(data)` / `main(data)` function, a `main()` that reads `input()`, or a plain script.
2. Builds test input for each n. An LLM suggests an input expression that fits the code, and a simple default is used if no LLM is available.
3. Runs each size in a **separate process** (best of several runs) and fits a line to `log(time)` vs `log(n)`. If time ≈ c·nᵏ, the slope is k: about 1 means O(n), about 2 means O(n²), and so on.

**Safety measures for running submitted code:** per-run and total timeouts, an isolated interpreter (`python -I`), a minimal environment (API keys from `.env` are not passed to the child process), a throw-away working directory, and on Linux/macOS memory and CPU limits.
> This is **not** a full sandbox: the code can still use the network and the file system. Do not expose the API publicly; see *Limitations*.

### 3. AI suggestions: [`llm_client.py`](backend/analyzers/llm_client.py), [`ai_optimizer.py`](backend/analyzers/ai_optimizer.py)
- Providers are tried in order (`AI_PROVIDER=gemini,openrouter`), each with a timeout.
- Model answers are parsed defensively, handling markdown fences, wrapped objects and missing fields. An unusable answer moves on to the next provider.
- Errors are turned into readable messages (rate-limited, key rejected, model not found), and rule-based suggestions are returned as a fallback.

### 4. Persistence: [`database.py`](backend/database.py)
- One `analyses` table. Summary fields (language, complexities, issue count) are real columns so the history list, filters and stats are plain SQL. The full nested results are stored as JSON text.
- All queries use **parameterized SQL** (`?` placeholders), and `LIKE` wildcards in search text are escaped.
- Indexes on `language` and `created_at`, paginated listing (`limit` / `offset`), and stats via `COUNT` / `GROUP BY`.

## API

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/analyze` | Static analysis; saves the analysis and returns its `analysis_id` |
| `POST` | `/api/dynamic` | Runtime measurement (Python) |
| `POST` | `/api/ai` | AI (or rule-based) optimization suggestions |
| `GET` | `/api/languages` | Supported languages |
| `GET` | `/api/history?search=&language=&limit=&offset=` | Paginated, searchable history |
| `GET` | `/api/history/<id>` | One saved analysis with all results |
| `DELETE` | `/api/history/<id>` | Delete an analysis |
| `GET` | `/api/stats` | Totals, AI suggestion count, most common complexity, analyses per language |
| `GET` | `/api/health` | Health check |

Example:

```bash
curl -X POST http://127.0.0.1:5000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"code": "def solve(nums):\n    for a in nums:\n        for b in nums:\n            pass", "language": "python"}'
```

Errors are JSON with a clear message and status code: `400` invalid input, `404` not found, `405` wrong method, `413` code longer than 10,000 characters, `500` unexpected error (details are logged, not returned).

## Getting started

**Requirements:** Python 3.10+ (developed on 3.12) and Node.js 18+.

**Windows (scripts):** run `setup.bat` once, then `start-backend.bat` and `start-frontend.bat`.

**Manual setup:**

```bash
# Backend
cd backend
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pip install -r requirements-dev.txt
copy .env.example .env          # macOS/Linux: cp .env.example .env
python app.py                   # http://127.0.0.1:5000

# Frontend (second terminal)
cd frontend-new
npm install
npm run dev                     # http://localhost:3000
```

The SQLite database is created automatically at `backend/instance/codeoptima.db`.

### Configuration (`backend/.env`)

| Variable | Default | Purpose |
|---|---|---|
| `GEMINI_API_KEY` | – | Free key from [Google AI Studio](https://aistudio.google.com) (optional) |
| `OPENROUTER_API_KEY` | – | Free key from [OpenRouter](https://openrouter.ai/keys) (optional) |
| `AI_PROVIDER` | `gemini,openrouter` | Order in which providers are tried |
| `GEMINI_MODEL` / `OPENROUTER_MODEL` | see `.env.example` | Models to use (OpenRouter accepts a comma-separated list) |
| `AI_TIMEOUT` / `AI_MAX_TOKENS` | `30` / `2000` | AI request timeout (s) and answer size |
| `EXECUTION_TIMEOUT` / `DYNAMIC_TOTAL_TIMEOUT` | `5` / `30` | Time limit per run and for the whole measurement (s) |
| `MAX_INPUT_SIZE` | `10000` | Maximum code length in characters |
| `HOST` / `PORT` | `127.0.0.1` / `5000` | Keep `127.0.0.1`: the API runs submitted code |
| `FLASK_DEBUG` | `0` | Set to `1` only while debugging locally |
| `CORS_ORIGINS` | `http://localhost:3000,...` | Frontend origins allowed to call the API |
| `DATABASE_PATH` | `backend/instance/codeoptima.db` | SQLite file location |

The app works without any AI key. Suggestions then come from the built-in rules.

## Tests

```bash
cd backend
python -m pytest
```

110 tests cover:
- Static analysis: loops, binary search, recursion types, Java/C++.
- Runtime measurement: growth detection, timeouts, crashes, and checks that secrets are not visible to submitted code and temp files are cleaned up.
- API validation and status codes.
- AI fallback and parsing, with mocked HTTP responses (no real AI calls).
- Database behaviour, including SQL-injection and pagination tests.

Tests that touch the database use a temporary one, so they never change your data.

## Project structure

```
backend/
  app.py                  Flask app factory, error handlers, CORS
  config.py               Configuration classes
  database.py             SQLite schema and queries
  routes/                 analysis_routes.py, history_routes.py (Blueprints)
  analyzers/              static_analyzer.py, dynamic_analyzer.py, ai_optimizer.py, llm_client.py
  tests/                  pytest suite
frontend-new/
  src/pages/              Dashboard, CodeAnalyzer, AnalysisHistory, AnalysisDetail
  src/components/         Header, Sidebar, PerformanceChart, ReasonList
  src/services/api.js     All HTTP calls (timeouts, error handling)
  src/utils/format.js     Display helpers
```

## Limitations

- Complexity is an **estimate**. No tool can determine the exact Big-O of arbitrary code. The analyzer recognises common patterns, and runtime measurement is there to check it.
- Runtime measurement supports Python only.
- Submitted code runs in a separate, limited process, but not in a real sandbox (network and file access are possible; memory limits apply only on Linux/macOS).
- No user accounts: all analyses share one history.

## Future work

- Run submitted code in a locked-down Docker container (no network, read-only file system).
- User accounts (JWT) with per-user history.
- PostgreSQL and a deployed demo.
- Runtime measurement for Java and C++.
- A background job queue for long measurements.
