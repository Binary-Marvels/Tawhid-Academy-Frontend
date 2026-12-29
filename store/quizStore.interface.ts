export interface QuizStoreState {
  selectedStudentId: number | null | undefined;
  selectedStudentName: string | null | undefined;
  selectedTeacherId: number | null | undefined;
  selectedTeacherName: string | null | undefined;
  lessonId: number | null | undefined;
  quizClassType: string | null | undefined;
  quizStatStartDate: any;
  quizStatEndDate: any;
  quizTab: 'all' | 'completed' | 'in_progress';
  quizSearch: string;
}

export interface QuizStoreActions {
  setSelectedStudentId: (value: number | null | undefined) => void;
  setSelectedStudentName: (value: string | null | undefined) => void;
  setSelectedTeacherId: (value: number | null | undefined) => void;
  setSelectedTeacherName: (value: string | null | undefined) => void;
  setLessonId: (value: number | null | undefined) => void;
  setQuizClassType: (value: string | null | undefined) => void;
  setQuizStatStartDate: (value: any) => void;
  setQuizStatEndDate: (value: any) => void;
}
