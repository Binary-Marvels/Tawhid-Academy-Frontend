/* eslint-disable @typescript-eslint/comma-dangle */
/* eslint-disable implicit-arrow-linebreak */
import { axios } from '../utils/axios';

export const addLesson = async (data: any) =>
  await axios.post('/lesson', data).then((res: any) => res.data);

export const deleteLesson = async (id: number) =>
  axios.delete(`/lesson/${id}`).then((res) => res.data);

export const getLesson = async ({ id, skip, take }: { id: number; skip?: number; take?: number }) =>
  axios.get(`/lesson/${id}`, { params: { skip, take } }).then((res) => res.data);

export const updateLessonDoc = async ({ id, data }: { id: number; data: any }) =>
  axios.post(`/lesson/doc/${id}`, data).then((res) => res.data);

export const updateLesson = async ({ id, data }: { id: number; data: any }) =>
  axios.patch(`/lesson/${id}`, data).then((res) => res.data);

export const getLessons = async ({
  skip,
  take,
  search,
  unitIds,
  unitId,
  pagination = 'true',
}: {
  skip: number;
  take: number;
  search?: string;
  pagination?: string;
  unitIds?: string[];
  unitId?: string | undefined;
}) =>
  axios
    .get(`/lesson`, {
      params: {
        skip,
        take,
        search,
        unitIds,
        unitId,
        pagination,
      },
    })
    .then((res) => res.data);

export const getLessonsCompleted = async ({
  courseId,
  studentUserId,
  lessonId,
  search,
  skip,
  take,
}: {
  courseId?: number | undefined;
  lessonId?: number | string | undefined;
  search?: string;
  studentUserId?: string | undefined;
  skip: number;
  take: number;
}) => {
  const params = new URLSearchParams({
    skip: skip.toString(),
    take: take.toString(),
  });
  if (courseId) {
    params.append('courseId', courseId.toString());
  }
  if (studentUserId) {
    params.append('studentUserId', studentUserId.toString());
  }
  if (lessonId) {
    params.append('lessonId', lessonId.toString());
  }
  if (search) {
    params.append('search', search);
  }
  return axios.get(`/lesson/attempt-completed`, { params }).then((res) => res.data);
};

export const getLessonsByFilters = async ({
  courseId,
  unitId,
  subjectId,
  search,
  skip,
  take,
}: {
  courseId?: number | undefined;
  unitId?: number | undefined;
  subjectId?: number | undefined;
  search?: string;
  skip: number;
  take: number;
}) => {
  const params = new URLSearchParams({
    skip: skip.toString(),
    take: take.toString(),
    pagination: 'true',
  });
  if (courseId) {
    params.append('courseId', courseId.toString());
  }
  if (unitId) {
    params.append('unitId', unitId.toString());
  }
  if (subjectId) {
    params.append('subjectId', subjectId.toString());
  }
  if (search) {
    params.append('search', search);
  }
  return axios.get(`/lesson`, { params }).then((res) => res.data);
};

export const lessonSequence = async (data: any) =>
  await axios.post('/sequence/lesson', data).then((res: any) => res?.data);
export const getNextLesson = async (
  courseId: number | null,
  unitId: number | null,
  lessonId: number | null
) =>
  await axios
    .get('/lesson/next-lesson', {
      params: { courseId, unitId, lessonId },
    })
    .then((res: any) => res?.data);
export const getPreviousLesson = async (
  courseId: number | null,
  unitId: number | null,
  lessonId: number | null,
  studentId: number | null
) =>
  await axios
    .get('/lesson/previous-lesson', {
      params: {
        courseId,
        unitId,
        lessonId,
        studentId,
      },
    })
    .then((res: any) => res?.data);
export const startLesson = async (data: any) =>
  await axios.post('/lesson/start-lesson', data).then((res: any) => res.data);

export const completeLesson = async (data: any) =>
  await axios
    .patch(
      `/lesson/complete-lesson/${data?.lessonId}?&courseId=${data?.courseId}&studentId=${data?.studentId}&slotId=${data?.slotId}`
    )
    .then((res: any) => res.data);

export const getLessonStudents = async ({
  id,
  skip,
  take,
  search,
}: {
  id: any;
  skip: number;
  take: number;
  search?: string | undefined;
}) => {
  const params = { skip, take, search };
  return await axios
    .get(`lesson/quiz-attempt?lessonId=${id}`, { params })
    .then((res: any) => res.data);
};
export const updateCompletedSlides = async ({
  id,
  isDemo,
  completedSlides,
}: {
  id: number | null | undefined;
  isDemo: boolean;
  completedSlides: number;
}) =>
  await axios
    .patch(`/lesson/attempt/${id}`, {
      completedSlides,
      isDemo,
    })
    .then((res: any) => res?.data);

export const getLessonStudentsProgress = async ({
  skip,
  take,
  lessonId,
}: {
  skip: number;
  take: number;
  lessonId: number;
}) =>
  await axios
    .get(`/student/by-lesson/${lessonId}?skip=${skip}&take=${take}`)
    .then((res: any) => res.data);
