import { create } from 'zustand';
import { QuizStoreActions, QuizStoreState } from './quizStore.interface';

const useQuizStore = create<QuizStoreState & QuizStoreActions>((set) => ({
  // Selected Student ID
  selectedStudentId: null,
  setSelectedStudentId: (value: number | null | undefined) => set({ selectedStudentId: value }),
  // Selected Student Name
  selectedStudentName: null,
  setSelectedStudentName: (value: string | null | undefined) => set({ selectedStudentName: value }),
  // Selected Teacher ID
  selectedTeacherId: null,
  setSelectedTeacherId: (value: number | null | undefined) => set({ selectedTeacherId: value }),
  // Selected Teacher Name
  selectedTeacherName: null,
  setSelectedTeacherName: (value: string | null | undefined) => set({ selectedTeacherName: value }),
  // Selected Quiz Status
  lessonId: null,
  setLessonId: (value: number | null | undefined) => set({ lessonId: value }),
  // Selected Quiz Class Type
  quizClassType: null,
  setQuizClassType: (value: any) => set({ quizClassType: value }),
  // Selected Quiz Stats Start Date
  quizStatStartDate: null,
  setQuizStatStartDate: (value: any) => set({ quizStatStartDate: value }),
  // Selected Quiz Stats End Date
  quizStatEndDate: null,
  setQuizStatEndDate: (value: any) => set({ quizStatEndDate: value }),
  // Selected Quiz Tab
  quizTab: 'all',
  setQuizTab: (value: any) => set({ quizTab: value }),
  // Selected Quiz Search
  quizSearch: '',
  setQuizSearch: (value: any) => set({ quizSearch: value }),
}));

export default useQuizStore;
