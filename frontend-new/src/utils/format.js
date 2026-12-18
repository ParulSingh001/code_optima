/** Small display helpers shared by several pages. */

const LANGUAGE_LABELS = { python: 'Python', java: 'Java', cpp: 'C++' }

export const LANGUAGES = Object.keys(LANGUAGE_LABELS)

export const languageLabel = (id) => LANGUAGE_LABELS[id] || id

/** Badge colour for a complexity string: green = fast, amber = polynomial, red = exponential. */
export function complexityBadgeClass(complexity = '') {
  if (/2\^n|exponential/i.test(complexity)) return 'badge-danger'
  if (/n[²³^]/.test(complexity)) return 'badge-warning'
  if (/O\(1\)|log n|O\(n\)/.test(complexity)) return 'badge-success'
  return 'badge-info'
}

/** 0.000123 -> "0.12 ms", 1.5 -> "1.500 s" */
export function formatSeconds(seconds) {
  if (seconds === null || seconds === undefined) return 'N/A'
  if (seconds < 1) return `${(seconds * 1000).toFixed(2)} ms`
  return `${seconds.toFixed(3)} s`
}

export const formatMemory = (mb) => (mb === null || mb === undefined ? 'N/A' : `${mb.toFixed(2)} MB`)

/** "just now", "5m ago", "3h ago", "2d ago", or a date for older items. */
export function timeAgo(timestamp) {
  const seconds = Math.floor((Date.now() - new Date(timestamp)) / 1000)
  if (seconds < 60) return 'just now'
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`
  if (seconds < 7 * 86400) return `${Math.floor(seconds / 86400)}d ago`
  return new Date(timestamp).toLocaleDateString()
}

/** First non-empty line of the code, used as the analysis name. */
export function nameFromCode(code) {
  const firstLine = code.split('\n').find((line) => line.trim())
  return firstLine ? firstLine.trim().slice(0, 60) : 'Untitled analysis'
}
