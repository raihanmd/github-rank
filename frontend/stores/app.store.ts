import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { AnalysisResult } from '@/types/shared';

export interface AnalysisHistoryItem {
  username: string;
  result: AnalysisResult;
  analyzedAt: string;
}

export type Theme = 'light' | 'dark' | 'system';

interface AppState {
  searchQuery: string;
  currentUsername: string | null;
  analysisHistory: AnalysisHistoryItem[];
  resultsCache: Map<string, AnalysisResult>;
  theme: Theme;
  isSearching: boolean;

  setSearchQuery: (query: string) => void;
  setCurrentUsername: (username: string | null) => void;
  addToHistory: (item: AnalysisHistoryItem) => void;
  clearHistory: () => void;
  cacheResult: (username: string, result: AnalysisResult) => void;
  getCachedResult: (username: string) => AnalysisResult | undefined;
  setTheme: (theme: Theme) => void;
  setIsSearching: (isSearching: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      searchQuery: '',
      currentUsername: null,
      analysisHistory: [],
      resultsCache: new Map(),
      theme: 'system',
      isSearching: false,

      setSearchQuery: (query) => set({ searchQuery: query }),

      setCurrentUsername: (username) => set({ currentUsername: username }),

      addToHistory: (item) =>
        set((state) => {
          const filtered = state.analysisHistory.filter(
            (h) => h.username.toLowerCase() !== item.username.toLowerCase()
          );
          return {
            analysisHistory: [item, ...filtered].slice(0, 50),
          };
        }),

      clearHistory: () => set({ analysisHistory: [] }),

      cacheResult: (username, result) =>
        set((state) => {
          const newCache = new Map(state.resultsCache);
          newCache.set(username.toLowerCase(), result);
          return { resultsCache: newCache };
        }),

      getCachedResult: (username) => {
        return get().resultsCache.get(username.toLowerCase());
      },

      setTheme: (theme) => set({ theme }),

      setIsSearching: (isSearching) => set({ isSearching }),
    }),
    {
      name: 'github-rank-storage',
      partialize: (state) => ({
        analysisHistory: state.analysisHistory,
        theme: state.theme,
      }),
    }
  )
);
