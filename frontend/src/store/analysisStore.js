import { create } from 'zustand';

export const useAnalysisStore = create((set) => ({
  // State
  code: '',
  language: 'python',
  isLoading: false,
  analysisResults: null,
  error: null,
  analysisHistory: [],
  analysis: null,

  // Actions
  setCode: (code) => set({ code }),
  setLanguage: (language) => set({ language }),
  setLoading: (isLoading) => set({ isLoading }),
  setAnalysisResults: (results) => set({ analysisResults: results }),
  setError: (error) => set({ error }),
  setAnalysisHistory: (history) => set({ analysisHistory: history }),
  setAnalysis: (analysis) => set({ analysis }),

  // Async actions
  analyzeCode: async (code, language) => {
    set({ isLoading: true, error: null });
    try {
      const { analyzeCode: callApi } = await import('../services/api.js');
      const results = await callApi(code, language);
      set({
        analysisResults: results,
        code,
        language,
        isLoading: false,
      });
      
      // Add to history
      set((state) => ({
        analysisHistory: [
          {
            id: Date.now(),
            code,
            language,
            timestamp: new Date(),
            results,
          },
          ...state.analysisHistory.slice(0, 9),
        ],
      }));
      
      return results;
    } catch (err) {
      set({
        error: err.message || 'Analysis failed',
        isLoading: false,
      });
      throw err;
    }
  },

  clearResults: () =>
    set({
      analysisResults: null,
      error: null,
    }),

  clearAll: () =>
    set({
      code: '',
      language: 'python',
      analysisResults: null,
      error: null,
    }),
}));
