/**
 * Utility Helper Functions
 * Common utilities used across the application
 */

/**
 * Formats date to readable string
 * @param {string|Date} date - Date to format
 * @param {string} format - Format type ('relative', 'date', 'time', 'full')
 * @returns {string} Formatted date string
 */
export const formatDate = (date, format = 'relative') => {
  const d = new Date(date)
  
  if (format === 'relative') {
    const now = new Date()
    const seconds = Math.floor((now - d) / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (seconds < 60) return 'just now'
    if (minutes < 60) return `${minutes}m ago`
    if (hours < 24) return `${hours}h ago`
    if (days < 7) return `${days}d ago`
    
    return d.toLocaleDateString()
  }

  if (format === 'date') {
    return d.toLocaleDateString()
  }

  if (format === 'time') {
    return d.toLocaleTimeString()
  }

  if (format === 'full') {
    return d.toLocaleString()
  }

  return d.toString()
}

/**
 * Validates code based on language and constraints
 * @param {string} code - Code to validate
 * @param {string} language - Programming language
 * @returns {Object} Validation result
 */
export const validateCode = (code, language) => {
  const errors = []
  
  if (!code || code.trim().length === 0) {
    errors.push('Code cannot be empty')
  }

  if (code.length > 100000) {
    errors.push('Code exceeds maximum length (100,000 characters)')
  }

  const validLanguages = ['python', 'javascript', 'java', 'cpp', 'c']
  if (!validLanguages.includes(language)) {
    errors.push('Invalid programming language')
  }

  return {
    isValid: errors.length === 0,
    errors,
  }
}

/**
 * Parses complexity string to level
 * @param {string} complexity - Complexity string (e.g., "O(n log n)")
 * @returns {number} Complexity level (1-8)
 */
export const getComplexityLevel = (complexity) => {
  const levels = {
    'O(1)': 1,
    'O(log n)': 2,
    'O(n)': 3,
    'O(n log n)': 4,
    'O(n²)': 5,
    'O(n³)': 6,
    'O(2^n)': 7,
    'O(n!)': 8,
  }
  return levels[complexity] || 0
}

/**
 * Gets color for complexity level
 * @param {string} complexity - Complexity string
 * @returns {string} CSS color class
 */
export const getComplexityColor = (complexity) => {
  const level = getComplexityLevel(complexity)
  if (level <= 2) return '#10b981' // Green
  if (level <= 4) return '#f59e0b' // Amber
  return '#ef4444' // Red
}

/**
 * Truncates text to specified length
 * @param {string} text - Text to truncate
 * @param {number} length - Maximum length
 * @returns {string} Truncated text
 */
export const truncateText = (text, length = 100) => {
  if (!text) return ''
  return text.length > length ? text.substring(0, length) + '...' : text
}

/**
 * Copies text to clipboard
 * @param {string} text - Text to copy
 * @returns {Promise<boolean>} Success status
 */
export const copyToClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch (error) {
    console.error('Failed to copy to clipboard:', error)
    return false
  }
}

/**
 * Debounces function calls
 * @param {Function} func - Function to debounce
 * @param {number} delay - Delay in milliseconds
 * @returns {Function} Debounced function
 */
export const debounce = (func, delay = 300) => {
  let timeoutId
  return (...args) => {
    clearTimeout(timeoutId)
    timeoutId = setTimeout(() => func(...args), delay)
  }
}

/**
 * Throttles function calls
 * @param {Function} func - Function to throttle
 * @param {number} limit - Time limit in milliseconds
 * @returns {Function} Throttled function
 */
export const throttle = (func, limit = 300) => {
  let lastRun = 0
  return (...args) => {
    const now = Date.now()
    if (now - lastRun >= limit) {
      func(...args)
      lastRun = now
    }
  }
}

/**
 * Highlights code syntax (basic)
 * @param {string} code - Code to highlight
 * @param {string} language - Programming language
 * @returns {string} HTML with syntax highlighting
 */
export const highlightCode = (code, language) => {
  // Basic implementation - can be enhanced with Prism.js or Highlight.js
  const keywords = {
    python: ['def', 'class', 'if', 'else', 'for', 'while', 'import', 'from', 'return'],
    javascript: ['function', 'const', 'let', 'var', 'if', 'else', 'for', 'while', 'return'],
    java: ['public', 'private', 'class', 'if', 'else', 'for', 'while', 'return'],
  }

  let highlighted = code
  const langKeywords = keywords[language] || []
  
  langKeywords.forEach((keyword) => {
    const regex = new RegExp(`\\b${keyword}\\b`, 'g')
    highlighted = highlighted.replace(regex, `<span class="keyword">${keyword}</span>`)
  })

  return highlighted
}

/**
 * Generates a unique ID
 * @returns {string} Unique ID
 */
export const generateId = () => {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

/**
 * Checks if value is empty
 * @param {*} value - Value to check
 * @returns {boolean} True if empty
 */
export const isEmpty = (value) => {
  return value === null || value === undefined || value === '' || 
         (Array.isArray(value) && value.length === 0) ||
         (typeof value === 'object' && Object.keys(value).length === 0)
}

/**
 * Merges two objects deeply
 * @param {Object} target - Target object
 * @param {Object} source - Source object
 * @returns {Object} Merged object
 */
export const deepMerge = (target, source) => {
  const output = Object.assign({}, target)
  
  if (isObject(target) && isObject(source)) {
    Object.keys(source).forEach((key) => {
      if (isObject(source[key])) {
        if (!(key in target)) Object.assign(output, { [key]: source[key] })
        else output[key] = deepMerge(target[key], source[key])
      } else {
        Object.assign(output, { [key]: source[key] })
      }
    })
  }
  
  return output
}

/**
 * Checks if value is an object
 * @param {*} item - Item to check
 * @returns {boolean} True if object
 */
const isObject = (item) => {
  return item && typeof item === 'object' && !Array.isArray(item)
}

/**
 * Converts error to readable message
 * @param {Error|string} error - Error object or message
 * @returns {string} Readable error message
 */
export const getErrorMessage = (error) => {
  if (typeof error === 'string') return error
  if (error.message) return error.message
  if (error.error) return error.error
  return 'An unexpected error occurred'
}

/**
 * Formats bytes to readable format
 * @param {number} bytes - Number of bytes
 * @returns {string} Formatted size
 */
export const formatBytes = (bytes) => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

/**
 * Calculates execution time growth
 * @param {Array} data - Array of { inputSize, executionTime } objects
 * @returns {string} Estimated complexity
 */
export const estimateComplexity = (data) => {
  if (data.length < 2) return 'Unknown'

  // Simple estimation based on growth rate
  const ratio = data[data.length - 1].executionTime / data[0].executionTime
  const inputRatio = data[data.length - 1].inputSize / data[0].inputSize

  const growth = Math.log(ratio) / Math.log(inputRatio)

  if (growth < 0.5) return 'O(1)'
  if (growth < 1.5) return 'O(log n)'
  if (growth < 2.5) return 'O(n)'
  if (growth < 3.5) return 'O(n log n)'
  if (growth < 4.5) return 'O(n²)'

  return 'O(n³) or worse'
}

export default {
  formatDate,
  validateCode,
  getComplexityLevel,
  getComplexityColor,
  truncateText,
  copyToClipboard,
  debounce,
  throttle,
  highlightCode,
  generateId,
  isEmpty,
  deepMerge,
  getErrorMessage,
  formatBytes,
  estimateComplexity,
}