/* eslint-disable implicit-arrow-linebreak */
import { axios } from '../utils/axios';

const getStudents = async ({
  skip,
  take,
  search,
  isActive,
}: {
  skip?: number;
  take?: number;
  search?: string;
  isActive?: boolean;
}) =>
  axios
    .get('/user/students', {
      params: {
        skip,
        take,
        search,
        isActive,
      },
    })
    .then((res) => res.data);

const getSlotsStudent = async ({
  skip,
  take,
  search,
  teacherId,
  slotType,
}: {
  skip?: number;
  take?: number;
  search?: string;
  teacherId?: number;
  slotType?: string | null;
}) =>
  axios
    .get('/student/slots', {
      params: {
        skip,
        take,
        search,
        teacherId,
        slotType,
      },
    })
    .then((res) => res.data);

const getStudentsByTeacherId = async ({
  userId,
  search,
  skip,
  take,
}: {
  skip: number;
  take: number;
  userId: any;
  search: string;
}) =>
  axios
    .get(`/user/students-by-teacher/${userId}?skip=${skip}&take=${take}`, {
      params: {
        search,
      },
    })
    .then((res) => res.data);

export const getStudentsByTeacherCourse = async ({
  userId,
}: {
  userId: null | number | undefined;
}) =>
  await axios.get(`/student/by-teacher-and-course?userId=${userId}`).then((res: any) => res.data);

export const getStudentsByTeacherAndCourseDetail = async ({
  userId,
  courseId,
  status,
  skip,
  take,
}: {
  userId: string | number | null | undefined;
  courseId: string | number | null | undefined;
  status: string;
  skip?: number;
  take?: number;
}) =>
  axios
    .get('/student/by-teacher-and-course-detail', {
      params: {
        userId,
        status,
        courseId,
        skip,
        take,
      },
    })
    .then((res: any) => res.data);

export { getStudents, getStudentsByTeacherId, getSlotsStudent };
