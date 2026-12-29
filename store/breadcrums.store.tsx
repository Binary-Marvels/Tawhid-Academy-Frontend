import { create } from 'zustand';
import { persist } from 'zustand/middleware';

type HistoryItem = {
  label: string;
  href: string;
};

type HistoryStore = {
  history: HistoryItem[];
  addToHistory: (item: HistoryItem) => void;
  updateLastHistory: (item: HistoryItem) => void; // 🆕 New method
  resetHistory: () => void;
};

const useHistoryStore = create<HistoryStore>()(
  persist(
    (set) => ({
      history: [],
      addToHistory: (item) => set((state) => {
          // Skip if href contains create
          if (item.href.includes('create')) {
            return { history: state.history };
          }

          const existingIndex = state.history.findIndex((i) => i.href === item.href);

          if (existingIndex !== -1) {
            // Trim future history
            return {
              history: [...state.history.slice(0, existingIndex + 1)],
            };
          }

          return { history: [...state.history, item] };
        }),
      updateLastHistory: (item) => set((state) => {
        if (state.history.length === 0) return { history: state.history };

        const updatedHistory = [...state.history];
        updatedHistory[updatedHistory.length - 1] = item;
        return { history: updatedHistory };
      }),
      resetHistory: () => set({ history: [] }),
    }),
    {
      name: 'breadcrumb-history', // 🔐 localStorage key
    },
  ),
);

export default useHistoryStore;
