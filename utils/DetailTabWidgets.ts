/* eslint-disable implicit-arrow-linebreak */
export interface WidgetData {
  timeDuration?: string;
  documentCount?: number;
  studentNotesCount?: number;
  quizCount?: number;
  unitCount?: number;
  difficulty?: string;
  activities?: number;
}
// tes
export interface SubjectWidgetData {
  course?: number;
  teacher?: number;
  student?: number;
  type?: number;
}

export interface CourseWidgetData {
  level?: number;
  age?: string;
  difficulty?: string;
  rating?: number;
  unit?: number;
  teacher?: number;
  student?: number;
  quizCount?: number;
  enrollment?: number;
}

export const generateSubjectWidgets = (data: SubjectWidgetData) =>
  [
    data?.course != null && {
      id: 1,
      image: '/assets/icons/tabCourse.svg',
      title: `<b>${data?.course}</b> Courses`,
    },
    data?.student != null && {
      id: 2,
      image: '/assets/icons/tabStudent.svg',
      title: `<b>${data?.student}</b> Students`,
    },
    data?.type != null && {
      id: 3,
      image: '/assets/icons/tabFlow.svg',
      title: data?.type,
    },
    data?.teacher != null && {
      id: 4,
      image: '/assets/icons/tabTeacher.svg',
      title: `<b>${data?.teacher}</b> Teachers`,
    },
  ]?.filter(Boolean);

export const generateCourseWidgets = (data: CourseWidgetData) => {
  const widgets = [
    data?.level != null && {
      id: 1,
      image: '/assets/icons/tabLevel.svg',
      title: `<b>${data?.level}</b>`,
    },
    data?.age != null && {
      id: 2,
      image: '/assets/icons/tabAge.svg',
      title: `<b>${data?.age}</b>`,
    },
    data?.difficulty != null && {
      id: 3,
      image: '/assets/icons/tabDiff.svg',
      title: data?.difficulty,
    },
    data?.enrollment != null && {
      id: 4,
      image: '/assets/icons/tabStudent.svg',
      title: `<b>${data?.enrollment}</b> Students`,
    },
    data?.teacher != null && {
      id: 5,
      image: '/assets/icons/tabTeacher.svg',
      title: `<b>${data?.teacher}</b> Teachers`,
    },
    data?.unit != null && {
      id: 6,
      image: '/assets/icons/tabUnit.svg',
      title: `<b>${data?.unit}</b> Units`,
    },
    data?.rating != null && {
      id: 7,
      image: '/assets/icons/tabRating.svg',
      title: `<b>${data?.rating}</b> Rating`,
    },
    data?.quizCount != null && {
      id: 8,
      image: '/assets/icons/tabQues.svg',
      title: `<b>${data?.quizCount}</b> Quizzes`,
    },
  ]?.filter(Boolean); // 👈 removes all false/null

  return widgets as { id: number; image: string; title: string }[];
};

export const generateDemoCourseWidgets = (data: CourseWidgetData) => {
  const widgets = [
    data?.age != null && {
      id: 2,
      image: '/assets/icons/tabAge.svg',
      title: `<b>${data?.age}</b>`,
    },
    data?.difficulty != null && {
      id: 3,
      image: '/assets/icons/tabDiff.svg',
      title: data?.difficulty,
    },
    data?.student != null && {
      id: 4,
      image: '/assets/icons/tabStudent.svg',
      title: `<b>${data?.student}</b> Students`,
    },
    data?.teacher != null && {
      id: 5,
      image: '/assets/icons/tabTeacher.svg',
      title: `<b>${data?.teacher}</b> Teachers`,
    },
  ]?.filter(Boolean); // 👈 removes all false/null

  return widgets as { id: number; image: string; title: string }[];
};

export const unitWidgets = ({ data }: { data: any }) => {
  const widgets = [
    data?._count?.Course != null && {
      id: 1,
      image: '/assets/icons/tabCourse.svg',
      title: `<b>${data?._count?.Course}</b> Courses`,
    },
    data?._count?.Document != null && {
      id: 2,
      image: '/assets/icons/tabDoc.svg',
      title: `<b>${data?._count?.Document}</b> Documents`,
    },
    data?.difficulty != null && {
      id: 3,
      image: '/assets/icons/tabDiff.svg',
      title: data?.difficulty,
    },
  ]?.filter(Boolean);

  return widgets as { id: number; image: string; title: string }[];
};

export const generateLessonWidgets = (data: WidgetData) => {
  const widgets = [
    data?.difficulty != null && {
      id: 1,
      image: '/assets/icons/tabDiff.svg',
      title: data?.difficulty,
    },
    data?.timeDuration != null && {
      id: 2,
      image: '/assets/icons/tabTime.svg',
      title: `<b>${data?.timeDuration}</b>`,
    },
    data?.documentCount != null && {
      id: 3,
      image: '/assets/icons/tabDoc.svg',
      title: `<b>${data?.documentCount}</b> Documents`,
    },
    data?.studentNotesCount != null && {
      id: 4,
      image: '/assets/icons/tabStudent.svg',
      title: `<b>${data?.studentNotesCount}</b> Student Notes`,
    },
    data?.quizCount != null && {
      id: 5,
      image: '/assets/icons/tabQues.svg',
      title: `<b>${data?.quizCount}</b> Quizzes`,
    },
    {
      id: 6,
      image: '/assets/icons/tabSlide.svg',
      title: 'Slide Deck',
    },
    data?.unitCount != null && {
      id: 7,
      image: '/assets/icons/tabUnit.svg',
      title: `<b>${data?.unitCount}</b> Unit`,
    },
    data?.activities != null && {
      id: 8,
      image: '/assets/icons/activitiesCompleted.svg',
      title: `<b>${data?.activities}</b> ${data?.activities > 1 ? 'Activities' : 'Activity'}`,
    },
  ]?.filter(Boolean);

  return widgets as { id: number; image: string; title: string }[];
};
export const generateTeacherViewLessonWidgets = (data: any) => {
  const widgets = [
    data?.difficulty != null && {
      id: 1,
      image: '/assets/icons/tabDiff.svg',
      title: data?.difficulty,
    },
    data?.timeDuration != null && {
      id: 2,
      image: '/assets/icons/tabTime.svg',
      title: `<b>${data?.timeDuration}</b>`,
    },
    data?.level != null && {
      id: 8,
      image: '/assets/icons/tabLevel.svg',
      title: `Level <b>${data?.level}</b>`,
    },
    data?.documentCount != null && {
      id: 3,
      image: '/assets/icons/tabDoc.svg',
      title: `<b>${data?.documentCount}</b> Documents`,
    },
    {
      id: 4,
      image: '/assets/icons/tabTeacher.svg',
      title: `<b></b> Teachers Notes`,
    },
    data?.studentNotesCount != null && {
      id: 4,
      image: '/assets/icons/tabStudent.svg',
      title: `<b>${data?.studentNotesCount}</b> Students Notes`,
    },
    data?.quizCount != null && {
      id: 5,
      image: '/assets/icons/tabQues.svg',
      title: `<b>${data?.quizCount}</b> Quizzes`,
    },
    {
      id: 6,
      image: '/assets/icons/tabSlide.svg',
      title: 'Slide Deck',
    },
    data?.unitCount != null && {
      id: 7,
      image: '/assets/icons/tabUnit.svg',
      title: `<b>${data?.unitCount}</b> Unit`,
    },
    data?.activities != null && {
      id: 8,
      image: '/assets/icons/activitiesCompleted.svg',
      title: `<b>${data?.activities}</b> ${data?.activities > 1 ? 'Activities' : 'Activity'}`,
    },
  ]?.filter(Boolean);

  return widgets as { id: number; image: string; title: string }[];
};
export const generateTeacherViewWidgets = (data: any) => {
  const widgets = [
    data?.courses != null && {
      id: 1,
      image: '/assets/icons/tabCourse.svg',
      title: `<b>${data?.courses}</b> Courses`,
    },
    data?.students != null && {
      id: 2,
      image: '/assets/icons/tabStudent.svg',
      title: `<b>${data?.students}</b>+ Students`,
    },
    data?.type != null && {
      id: 3,
      image: '/assets/icons/tabFlow.svg',
      title: `${data?.type}`,
    },
    data?.teachers != null && {
      id: 4,
      image: '/assets/icons/tabTeacher.svg',
      title: `<b>${data?.teachers}</b> Teachers`,
    },
  ]?.filter(Boolean);

  return widgets as { id: number; image: string; title: string }[];
};

export const quizWidgets = ({ data }: { data: any }) => {
  const widgets = [
    data?.difficulty != null && {
      id: 1,
      image: '/assets/icons/tabDiff.svg',
      title: data?.difficulty,
    },
    data?._count?.Lesson != null && {
      id: 2,
      image: '/assets/icons/tabLesson.svg',
      title: `<b>${data?._count?.Lesson}</b> Lessons`,
    },
    data?._count?.Question != null && {
      id: 3,
      image: '/assets/icons/tabQues.svg',
      title: `<b>${data?._count?.Question}</b> Questions`,
    },
    data?._count?.Unit != null && {
      id: 4,
      image: '/assets/icons/tabUnit.svg',
      title: `<b>${data?._count?.Unit}</b> Units`,
    },
  ]?.filter(Boolean);

  return widgets as { id: number; image: string; title: string }[];
};
