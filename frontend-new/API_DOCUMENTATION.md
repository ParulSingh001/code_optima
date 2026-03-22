# API Documentation

## Base Configuration

**Base URL**: `http://localhost:5000/api`

**Content-Type**: `application/json`

**Response Format**: JSON

## Endpoints

### 1. Analyze Code

Analyzes submitted source code and returns complexity metrics, issues, and suggestions.

**Endpoint**: `POST /analyze`

**Request**:
```json
{
  "code": "def bubble_sort(arr):\n    n = len(arr)\n    for i in range(n):\n        for j in range(0, n-i-1):\n            if arr[j] > arr[j+1]:\n                arr[j], arr[j+1] = arr[j+1], arr[j]\n    return arr",
  "language": "python"
}
```

**Parameters**:
| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| code | string | Yes | Source code to analyze (max 100,000 chars) |
| language | string | Yes | Programming language: python, javascript, java, cpp, c |

**Response** (Success - 200):
```json
{
  "id": "anal_123456",
  "code": "...",
  "language": "python",
  "timestamp": "2024-01-15T10:30:00Z",
  "static_analysis": {
    "time_complexity": "O(n²)",
    "space_complexity": "O(1)",
    "loops": 2,
    "recursion_depth": 0,
    "patterns": ["Sorting", "Brute Force"]
  },
  "dynamic_analysis": {
    "time_complexity": "O(n²)",
    "space_complexity": "O(1)",
    "performance_data": [
      {"input_size": 100, "execution_time": 5.2},
      {"input_size": 1000, "execution_time": 512.3},
      {"input_size": 10000, "execution_time": 51234.5}
    ]
  },
  "issues": [
    {
      "name": "Inefficient Sorting",
      "severity": "high",
      "description": "Bubble sort is O(n²) which is inefficient for large datasets",
      "line": 2,
      "suggestion": "Use quicksort or mergesort for better performance"
    }
  ],
  "suggestions": [
    {
      "title": "Use Built-in Sort",
      "description": "Python's built-in sorted() uses Timsort which is O(n log n)",
      "example": "return sorted(arr)",
      "impact": "Improves time complexity from O(n²) to O(n log n)"
    }
  ]
}
```

**Error Responses**:
- `400 Bad Request`: Invalid code or language
- `413 Payload Too Large`: Code exceeds size limit
- `422 Unprocessable Entity`: Code syntax error
- `500 Internal Server Error`: Server error during analysis

### 2. Get Analysis History

Retrieves all previous code analyses with pagination.

**Endpoint**: `GET /history`

**Query Parameters**:
| Parameter | Type | Default | Description |
|-----------|------|---------|-------------|
| page | integer | 1 | Page number for pagination |
| limit | integer | 10 | Number of items per page |
| language | string | - | Filter by programming language |
| sort | string | date | Sort by: date, complexity, issues |
| order | string | desc | Sort order: asc, desc |

**Request**:
```
GET /history?page=1&limit=10&sort=date&order=desc
```

**Response** (Success - 200):
```json
{
  "total": 45,
  "page": 1,
  "limit": 10,
  "pages": 5,
  "data": [
    {
      "id": "anal_123456",
      "code_name": "Quick Sort Algorithm",
      "language": "python",
      "time_complexity": "O(n log n)",
      "space_complexity": "O(log n)",
      "status": "completed",
      "timestamp": "2024-01-15T10:30:00Z",
      "issue_count": 1,
      "suggestion_count": 2
    }
    // ... more analyses
  ]
}
```

**Error Responses**:
- `400 Bad Request`: Invalid pagination parameters
- `401 Unauthorized`: User not authenticated (if auth required)
- `500 Internal Server Error`: Server error

### 3. Get Analysis Detail

Retrieves detailed information about a specific analysis.

**Endpoint**: `GET /analysis/:id`

**Path Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| id | string | Analysis ID |

**Request**:
```
GET /analysis/anal_123456
```

**Response** (Success - 200):
```json
{
  "id": "anal_123456",
  "code": "...",
  "language": "python",
  "timestamp": "2024-01-15T10:30:00Z",
  "static_analysis": {
    "time_complexity": "O(n log n)",
    "space_complexity": "O(log n)",
    "loops": 1,
    "recursion_depth": "O(log n)",
    "patterns": ["Divide and Conquer", "Recursion"]
  },
  "dynamic_analysis": {
    "time_complexity": "O(n log n)",
    "space_complexity": "O(log n)",
    "performance_data": [
      {"input_size": 100, "execution_time": 0.5},
      {"input_size": 1000, "execution_time": 7.2},
      {"input_size": 10000, "execution_time": 95.4}
    ]
  },
  "issues": [
    {
      "name": "Pivot Selection",
      "severity": "medium",
      "description": "First element pivot can lead to O(n²) in worst case",
      "line": 4,
      "suggestion": "Use random pivot or median-of-three"
    }
  ],
  "ai_suggestions": [
    {
      "title": "Randomize Pivot",
      "description": "Improve worst-case complexity",
      "example": "pivot = random.choice(arr)",
      "impact": "Ensures O(n log n) average case"
    }
  ]
}
```

**Error Responses**:
- `404 Not Found`: Analysis not found
- `401 Unauthorized`: User not authorized to view analysis
- `500 Internal Server Error`: Server error

### 4. Get Dashboard Statistics

Retrieves aggregated statistics for the dashboard.

**Endpoint**: `GET /stats`

**Request**:
```
GET /stats
```

**Response** (Success - 200):
```json
{
  "total_analyses": 45,
  "average_time_complexity": "O(n log n)",
  "average_space_complexity": "O(n)",
  "total_issues_found": 67,
  "total_suggestions": 89,
  "languages_used": {
    "python": 20,
    "javascript": 15,
    "java": 7,
    "cpp": 2,
    "c": 1
  },
  "complexity_distribution": {
    "O(1)": 5,
    "O(log n)": 8,
    "O(n)": 15,
    "O(n log n)": 12,
    "O(n²)": 5
  },
  "recent_analyses": [
    {
      "id": "anal_123456",
      "code_name": "Quick Sort",
      "language": "python",
      "time_complexity": "O(n log n)",
      "timestamp": "2024-01-15T10:30:00Z"
    }
    // ... more recent analyses
  ]
}
```

**Error Responses**:
- `500 Internal Server Error`: Server error

### 5. Delete Analysis

Deletes a specific analysis record.

**Endpoint**: `DELETE /analysis/:id`

**Path Parameters**:
| Parameter | Type | Description |
|-----------|------|-------------|
| id | string | Analysis ID |

**Request**:
```
DELETE /analysis/anal_123456
```

**Response** (Success - 200):
```json
{
  "status": "success",
  "message": "Analysis deleted successfully",
  "id": "anal_123456"
}
```

**Error Responses**:
- `404 Not Found`: Analysis not found
- `401 Unauthorized`: User not authorized to delete
- `500 Internal Server Error`: Server error

## Error Response Format

All error responses follow this format:

```json
{
  "status": "error",
  "code": "INVALID_CODE",
  "message": "The provided code has syntax errors",
  "details": {
    "line": 5,
    "column": 10,
    "error": "Unexpected token"
  }
}
```

## Status Codes

| Code | Meaning |
|------|---------|
| 200 | OK - Request successful |
| 400 | Bad Request - Invalid parameters |
| 401 | Unauthorized - Authentication required |
| 403 | Forbidden - User not authorized |
| 404 | Not Found - Resource doesn't exist |
| 413 | Payload Too Large - Code size exceeds limit |
| 422 | Unprocessable Entity - Invalid code syntax |
| 429 | Too Many Requests - Rate limit exceeded |
| 500 | Internal Server Error - Server error |
| 503 | Service Unavailable - Server maintenance |

## Rate Limiting

**Limits** (per user per hour):
- 100 analysis requests
- 1000 history requests
- 5000 detail requests

**Rate Limit Headers**:
```
X-RateLimit-Limit: 100
X-RateLimit-Remaining: 95
X-RateLimit-Reset: 1642252800
```

## Authentication (Future)

**Header**:
```
Authorization: Bearer <token>
```

**Token Obtained From**:
```
POST /auth/login
```

## Pagination

**Parameters**:
- `page`: Page number (1-indexed)
- `limit`: Items per page (1-100, default 10)

**Response**:
```json
{
  "total": 100,
  "page": 1,
  "limit": 10,
  "pages": 10,
  "data": [...]
}
```

## Example Requests

### Using cURL

```bash
# Analyze code
curl -X POST http://localhost:5000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{
    "code": "def hello(): return \"world\"",
    "language": "python"
  }'

# Get history
curl http://localhost:5000/api/history?page=1&limit=10

# Get analysis detail
curl http://localhost:5000/api/analysis/anal_123456

# Delete analysis
curl -X DELETE http://localhost:5000/api/analysis/anal_123456
```

### Using JavaScript/Fetch

```javascript
// Analyze code
const response = await fetch('http://localhost:5000/api/analyze', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    code: 'def hello(): return "world"',
    language: 'python'
  })
})
const result = await response.json()

// Get history
const historyResponse = await fetch(
  'http://localhost:5000/api/history?page=1&limit=10'
)
const history = await historyResponse.json()
```

## Frontend Integration

### Using API Service

```javascript
import * as api from '@/services/api'

// Analyze code
const result = await api.analyzeCode(code, language)

// Get history
const history = await api.getAnalysisHistory()

// Get detail
const detail = await api.getAnalysisDetail(analysisId)

// Delete
await api.deleteAnalysis(analysisId)
```

## Response Time Expectations

| Endpoint | Time |
|----------|------|
| POST /analyze | 2-5 seconds |
| GET /history | 100-500ms |
| GET /analysis/:id | 100-300ms |
| GET /stats | 200-500ms |
| DELETE /analysis/:id | 100-200ms |

## CORS Configuration

**Required Headers** (in response):
```
Access-Control-Allow-Origin: http://localhost:3000
Access-Control-Allow-Methods: GET, POST, DELETE, PUT
Access-Control-Allow-Headers: Content-Type, Authorization
```

## WebSocket Events (Future)

For real-time analysis updates:

```javascript
const ws = new WebSocket('ws://localhost:5000/ws')

ws.onmessage = (event) => {
  const { type, data } = JSON.parse(event.data)
  
  if (type === 'ANALYSIS_START') {
    console.log('Analysis started...')
  }
  
  if (type === 'ANALYSIS_PROGRESS') {
    console.log(`Progress: ${data.percentage}%`)
  }
  
  if (type === 'ANALYSIS_COMPLETE') {
    console.log('Analysis complete:', data.result)
  }
}
```

## Versioning

**Current Version**: v1

Future versions will use URL versioning:
```
/api/v1/analyze
/api/v2/analyze
```

---

**Last Updated**: 2024
**Version**: 1.0.0