/* eslint-disable implicit-arrow-linebreak */
import { axios } from '../utils/axios';

export const getCourses = async ({
  skip,
  take,
  search,
  selectedSubjectId,
  studentUserId,
  pagination = 'true',
}: // createdBy = 'SYSTEM',
{
  skip?: number | undefined;
  take?: number | undefined;
  search?: string | undefined;
  pagination?: string | undefined;
  selectedSubjectId?: number | undefined;
  studentUserId?: number | undefined;
  // createdBy?: string | undefined;
}) => {
  const params = new URLSearchParams({
    // createdBy,
  });

  if (skip !== undefined && take !== undefined) {
    params.append('skip', skip.toString());
    params.append('take', take.toString());
  }

  if (selectedSubjectId !== undefined) {
    params.append('subjectId', selectedSubjectId.toString());
  }
  if (search) {
    params.append('search', search);
  }

  if (pagination) {
    params.append('pagination', pagination);
  }
  if (studentUserId !== undefined) {
    params.append('studentUserId', studentUserId.toString());
  }

  return axios.get(`/course?${params.toString()}`).then((res) => res.data);
};

export const getSlotCourses = async ({
  skip,
  take,
  search,
  createdBy = 'USER',
  teacherId,
  studentId,
  slotType,
  isMushaf,
}: {
  skip?: number | undefined;
  take?: number | undefined;
  search?: string | undefined;
  createdBy?: string | undefined;
  teacherId?: number | undefined | null;
  studentId?: number | null | null;
  slotType?: string | null;
  isMushaf?: string | null;
}) => {
  const params = new URLSearchParams({
    createdBy,
  });

  if (skip !== undefined && take !== undefined) {
    params.append('skip', skip?.toString());
    params.append('take', take?.toString());
  }

  if (search) {
    params.append('search', search);
  }

  if (typeof teacherId === 'number' || typeof teacherId === 'string') {
    params.append('teacherId', teacherId.toString());
  }

  if (typeof studentId === 'number' || typeof studentId === 'string') {
    params.append('studentId', studentId.toString());
  }

  if (typeof slotType === 'string') {
    params.append('slotType', slotType);
  }

  if (typeof isMushaf === 'string') {
    params.append('isMushaf', isMushaf);
  }

  return axios.get(`/course/slots?${params.toString()}`).then((res) => res.data);
};

export const scheduler = async () =>
  await axios.get('/user/scheduler').then((res: any) => res.data);

export const addcourse = async (data: any) =>
  await axios.post('/course', data).then((res: any) => res.data);
export const updateCourse = async (data: any) =>
  await axios.patch(`/course/${data?.id}`, data?.data).then((res: any) => res.data);
export const getCourseById = async ({
  courseId,
  skip,
  take,
}: {
  courseId: number;
  skip?: number;
  take?: number;
}) => {
  const params = new URLSearchParams();
  if (skip !== undefined) params.append('skip', skip.toString());
  if (take !== undefined) params.append('take', take.toString());

  return axios
    .get(`/course/${courseId}${params.toString() ? `?${params.toString()}` : ''}`)
    .then((res) => res.data);
};

export const deleteCourse = async (courseid: string | undefined) =>
  await axios.delete(`/course/${Number(courseid)}`).then((res: any) => res.data);

export const updateCourseIllustration = async (fileId: any, formData: any) =>
  await axios.patch(`/file/${fileId}`, formData).then((res) => res.data);

export const newImageAdd = async ({
  courseId,
  demoCourseId,
  lessonId,
  quizId,
  unitId,
  subjectId,
  bookId,
  formData,
}: {
  courseId?: number;
  demoCourseId?: number;
  lessonId?: number;
  quizId?: number;
  unitId?: number;
  subjectId?: number;
  bookId?: number;
  formData: FormData;
}) => {
  if (courseId !== undefined) {
    formData.append('courseId', String(courseId));
  }

  if (demoCourseId !== undefined) {
    formData.append('demoCourseId', String(demoCourseId));
  }

  if (lessonId !== undefined) {
    formData.append('lessonId', String(lessonId));
  }

  if (quizId !== undefined) {
    formData.append('quizId', String(quizId));
  }

  if (subjectId !== undefined) {
    formData.append('subjectId', String(subjectId));
  }

  if (unitId !== undefined) {
    formData.append('unitId', String(unitId));
  }

  if (bookId !== undefined) {
    formData.append('bookId', String(bookId));
  }

  return await axios.post('/file/add', formData).then((res) => res.data);
};

export const updateCourseDocs = async ({
  courseId,
  data,
}: {
  courseId: string | undefined;
  data: any;
}) => await axios.post(`/course/doc/${courseId}`, data).then((res: any) => res.data);

export const courseSequence = async (data: any) =>
  await axios.post('/sequence/course', data).then((res: any) => res.data);

export const getEnrolledStudents = async ({
  skip,
  take,
  courseId,
  search,
}: {
  courseId: number;
  skip: number;
  take: number;
  search?: string | undefined;
}) => {
  const params = { skip, take, search };
  return await axios
    .get(`/course/enroll-student?courseId=${courseId}`, { params })
    .then((res: any) => res.data);
};
export const getNextCourse = async ({ courseId }: { courseId: number }) =>
  await axios.get(`/course/next-course/${courseId}`).then((res: any) => res.data);

export const getFlowiseCourses = async ({
  courseId,
  studentId,
}: {
  courseId: number | null;
  studentId?: number | null;
}) => {
  const params: Record<string, any> = {};

  if (courseId != null) params.courseId = courseId;
  if (studentId != null) params.studentId = studentId;

  return await axios.get(`/course/flowis`, { params }).then((res: any) => res.data);
};

export const getEnrolledCourseUnitsAndLessons = async ({
  courseId,
  studentId,
}: {
  courseId: number | null;
  studentId?: number | null;
}) => {
  const params: Record<string, any> = {};

  if (courseId != null) params.courseId = courseId;
  if (studentId != null) params.studentId = studentId;

  return await axios.get(`course/unit-lesson`, { params }).then((res: any) => res.data);
};
