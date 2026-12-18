/**
 * API service: the only place that talks to the backend.
 *
 * In development the Vite dev server forwards /api/* to the Flask backend
 * (see vite.config.js), so the browser only ever talks to one origin.
 * For a production build, set VITE_API_URL (e.g. https://api.example.com/api).
 */

const API_BASE_URL = (import.meta.env.VITE_API_URL || '/api').replace(/\/$/, '')

// AI calls may try several providers one after another, so they get more time.
const TIMEOUTS_MS = { analyze: 30_000, dynamic: 90_000, ai: 90_000 }

export const MAX_CODE_LENGTH = 10_000 // keep in sync with MAX_INPUT_SIZE in backend/.env

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

/**
 * Send a request and return the parsed JSON body.
 * Throws ApiError with a message that is safe to show to the user.
 */
async function request(method, path, body = undefined, timeoutMs = 15_000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)

  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: body === undefined ? {} : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: controller.signal,
    })
  } catch (error) {
    if (error.name === 'AbortError') {
      throw new ApiError(`The server took longer than ${timeoutMs / 1000} seconds to respond. Please try again.`)
    }
    throw new ApiError('Cannot reach the CodeOptima server. Make sure the backend is running on port 5000.')
  } finally {
    clearTimeout(timer)
  }

  let data = null
  try {
    data = await response.json()
  } catch {
    // Not JSON (e.g. a proxy error page): handled below.
  }

  if (!response.ok || !data || data.status !== 'success') {
    const message = data?.error || `Request failed (HTTP ${response.status}).`
    throw new ApiError(message, response.status)
  }
  return data
}

// ------------------------------------------------------------ analysis

/** Static analysis (fast, runs no code). The backend also saves it: the response has `analysis_id`. */
export const analyzeCode = (code, language) =>
  request('POST', '/analyze', { code, language }, TIMEOUTS_MS.analyze)

/** Runs Python code on growing inputs and measures the time; saved on the given analysis. */
export const runDynamicAnalysis = (code, language, analysisId) =>
  request('POST', '/dynamic', { code, language, analysis_id: analysisId }, TIMEOUTS_MS.dynamic)

/** AI suggestions; the static analysis is sent along so the backend need not redo it. */
export const getAiSuggestions = (code, language, staticAnalysis, analysisId) =>
  request('POST', '/ai', { code, language, static_analysis: staticAnalysis, analysis_id: analysisId }, TIMEOUTS_MS.ai)

// ------------------------------------------------------------- history

/** Saved analyses, newest first: { items: [...summaries], total }. */
export async function listAnalyses({ search = '', language = '', limit = 20, offset = 0 } = {}) {
  const params = new URLSearchParams({ limit, offset })
  if (search) params.set('search', search)
  if (language) params.set('language', language)
  const data = await request('GET', `/history?${params}`)
  return { items: data.items, total: data.total }
}

/** One saved analysis with all its results. */
export async function getAnalysis(id) {
  const data = await request('GET', `/history/${encodeURIComponent(id)}`)
  return data.analysis
}

export const deleteAnalysis = (id) => request('DELETE', `/history/${encodeURIComponent(id)}`)

/** Dashboard numbers computed by the database. */
export async function getStats() {
  const data = await request('GET', '/stats')
  return data.stats
}
