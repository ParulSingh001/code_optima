/**
 * Application Constants
 * Centralized configuration and constants
 */

// API Configuration
export const API_BASE_URL = process.env.VITE_API_URL || 'http://localhost:5000/api'
export const API_TIMEOUT = 30000 // 30 seconds

// Supported Languages
export const SUPPORTED_LANGUAGES = [
  { id: 'python', name: 'Python', icon: '🐍' },
  { id: 'javascript', name: 'JavaScript', icon: '⚙️' },
  { id: 'java', name: 'Java', icon: '☕' },
  { id: 'cpp', name: 'C++', icon: '⚡' },
  { id: 'c', name: 'C', icon: '📝' },
]

// Complexity Analysis Constants
export const COMPLEXITY_LEVELS = {
  CONSTANT: 'O(1)',
  LOGARITHMIC: 'O(log n)',
  LINEAR: 'O(n)',
  LINEARITHMIC: 'O(n log n)',
  QUADRATIC: 'O(n²)',
  CUBIC: 'O(n³)',
  EXPONENTIAL: 'O(2^n)',
  FACTORIAL: 'O(n!)',
}

// Issue Severity Levels
export const ISSUE_SEVERITY = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
}

// Status Constants
export const STATUS = {
  IDLE: 'idle',
  LOADING: 'loading',
  SUCCESS: 'success',
  ERROR: 'error',
}

// Pagination
export const ITEMS_PER_PAGE = 10
export const MAX_CODE_LENGTH = 100000 // Characters

// Algorithm Patterns
export const ALGORITHM_PATTERNS = [
  'Divide and Conquer',
  'Greedy',
  'Dynamic Programming',
  'Backtracking',
  'Brute Force',
  'Sliding Window',
  'Two Pointers',
  'Graph Traversal',
  'Binary Search',
  'Recursion',
  'Sorting',
  'Searching',
]

// Notifications
export const NOTIFICATION_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info',
}

// Time Formats
export const TIME_FORMATS = {
  FULL: 'YYYY-MM-DD HH:mm:ss',
  DATE: 'YYYY-MM-DD',
  TIME: 'HH:mm:ss',
  RELATIVE: 'relative',
}

// Feature Flags
export const FEATURES = {
  ENABLE_ANALYTICS: true,
  ENABLE_SHARING: false, // Coming soon
  ENABLE_COLLABORATION: false, // Coming soon
  ENABLE_EXPORT: false, // Coming soon
}

// Error Messages
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Network error. Please check your connection.',
  INVALID_CODE: 'Please enter valid code.',
  ANALYSIS_FAILED: 'Code analysis failed. Please try again.',
  INVALID_LANGUAGE: 'Unsupported programming language.',
  SERVER_ERROR: 'Server error. Please try again later.',
  TIMEOUT: 'Request timeout. Please try again.',
  EMPTY_CODE: 'Please paste some code to analyze.',
  CODE_TOO_LONG: `Code exceeds maximum length of ${MAX_CODE_LENGTH} characters.`,
}

// Success Messages
export const SUCCESS_MESSAGES = {
  ANALYSIS_COMPLETE: 'Code analysis completed successfully!',
  COPY_TO_CLIPBOARD: 'Copied to clipboard!',
  SAVED: 'Changes saved successfully.',
}

// Navigation Items
export const NAVIGATION_ITEMS = [
  {
    id: 'dashboard',
    label: 'Dashboard',
    icon: 'dashboard',
    path: '/dashboard',
  },
  {
    id: 'analyzer',
    label: 'Code Analyzer',
    icon: 'analyzer',
    path: '/analyzer',
  },
  {
    id: 'history',
    label: 'Analysis History',
    icon: 'history',
    path: '/history',
  },
]

// Default Config
export const DEFAULT_CONFIG = {
  language: 'python',
  theme: 'dark',
  autoSave: true,
  notifications: true,
}

export default {
  API_BASE_URL,
  API_TIMEOUT,
  SUPPORTED_LANGUAGES,
  COMPLEXITY_LEVELS,
  ISSUE_SEVERITY,
  STATUS,
  ITEMS_PER_PAGE,
  MAX_CODE_LENGTH,
  ALGORITHM_PATTERNS,
  NOTIFICATION_TYPES,
  TIME_FORMATS,
  FEATURES,
  ERROR_MESSAGES,
  SUCCESS_MESSAGES,
  NAVIGATION_ITEMS,
  DEFAULT_CONFIG,
}