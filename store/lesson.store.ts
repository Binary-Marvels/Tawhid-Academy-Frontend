import { create } from 'zustand';
import { getLesson } from '../services/lesson';

interface LessonState {
  lessonData: any | null;
  isLoading: boolean;
  error: string | null;
  fetchLesson: (id: number) => Promise<void>;
}

const useLessonStore = create<LessonState>((set) => ({
  lessonData: null,
  isLoading: false,
  error: null,
  fetchLesson: async (id: number) => {
    set({ isLoading: true, error: null });
    try {
      const data = await getLesson({ id });
      set({ lessonData: data });
    } catch (err: any) {
      set({ error: err.message || 'Failed to load lesson' });
    } finally {
      set({ isLoading: false });
    }
  },
}));

export default useLessonStore;
