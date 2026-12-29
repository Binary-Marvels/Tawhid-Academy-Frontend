export interface LessonHeaderProps {
  courseId: number | undefined;
  unitId: number | undefined;
  subjectId: number | undefined;
  searchlesson: string | undefined;
  setSubjectId: React.Dispatch<React.SetStateAction<number | undefined>>;
  setCourseId: React.Dispatch<React.SetStateAction<number | undefined>>;
  setUnitId: React.Dispatch<React.SetStateAction<number | undefined>>;
  setSearchlesson: React.Dispatch<React.SetStateAction<string | undefined>>;
}
export interface QuizHeaderProps {
  courseId: number | undefined;
  unitId: number | undefined;
  lessonId: number | undefined;
  searchQuiz: string;
  setCourseId: React.Dispatch<React.SetStateAction<number | undefined>>;
  setUnitId: React.Dispatch<React.SetStateAction<number | undefined>>;
  setLesson: React.Dispatch<React.SetStateAction<number | undefined>>;
  setSearchQuiz: React.Dispatch<React.SetStateAction<string>>;
}
export interface UnitHeaderProps {
  subject: any;
  course: any;
  setUnit: (val: any) => void;
  setCourse: (val: any) => void;
  setSubject: (val: any) => void;
}
export interface CourseHeaderProps {
  setSelectedSubjectId: React.Dispatch<React.SetStateAction<number | undefined>>;
  searchCourse: string | undefined;
  setSearchCourse: React.Dispatch<React.SetStateAction<string | undefined>>;
  setStudentUserId: React.Dispatch<React.SetStateAction<number | undefined>>;
}

export interface DemoCourseHeaderProps {
  searchCourse: string | undefined;
  setSearchCourse: React.Dispatch<React.SetStateAction<string | undefined>>;
  courseId: number | undefined;
  setCourseId: React.Dispatch<React.SetStateAction<number | undefined>>;
}
