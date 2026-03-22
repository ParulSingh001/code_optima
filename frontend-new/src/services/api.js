/**
 * API Service
 * Handles all communication with the backend API
 */

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api'

/**
 * Analyzes code and returns complexity metrics and suggestions
 * @param {string} code - The source code to analyze
 * @param {string} language - Programming language of the code
 * @returns {Promise<Object>} Analysis results
 */
export const analyzeCode = async (code, language) => {
  try {
    const response = await fetch(`${API_BASE_URL}/analyze`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ code, language }),
    })

    if (!response.ok) {
      throw new Error(`Analysis failed: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Error analyzing code:', error)
    throw error
  }
}

/**
 * Fetches analysis history
 * @returns {Promise<Array>} List of previous analyses
 */
export const getAnalysisHistory = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/history`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch history: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Error fetching analysis history:', error)
    throw error
  }
}

/**
 * Fetches detailed analysis for a specific ID
 * @param {number|string} analysisId - The analysis ID
 * @returns {Promise<Object>} Detailed analysis data
 */
export const getAnalysisDetail = async (analysisId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/analysis/${analysisId}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch analysis: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Error fetching analysis detail:', error)
    throw error
  }
}

/**
 * Fetches dashboard statistics
 * @returns {Promise<Object>} Dashboard stats
 */
export const getDashboardStats = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/stats`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`Failed to fetch stats: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Error fetching dashboard stats:', error)
    throw error
  }
}

/**
 * Deletes an analysis record
 * @param {number|string} analysisId - The analysis ID to delete
 * @returns {Promise<Object>} Deletion response
 */
export const deleteAnalysis = async (analysisId) => {
  try {
    const response = await fetch(`${API_BASE_URL}/analysis/${analysisId}`, {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    })

    if (!response.ok) {
      throw new Error(`Failed to delete analysis: ${response.statusText}`)
    }

    return await response.json()
  } catch (error) {
    console.error('Error deleting analysis:', error)
    throw error
  }
}

export default {
  analyzeCode,
  getAnalysisHistory,
  getAnalysisDetail,
  getDashboardStats,
  deleteAnalysis,
}