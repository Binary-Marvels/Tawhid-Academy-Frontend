/* eslint-disable implicit-arrow-linebreak */
import { axios } from '../utils/axios';

const getStudentStats = async ({
  userId,
  startDate,
  endDate,
  selectedTimezone,
}: {
  userId?: number;
  startDate?: string;
  endDate?: string;
  selectedTimezone?: string;
}) =>
  axios
    .get(`/student/${userId}/stats`, {
      params: {
        startDate,
        endDate,
        selectedTimezone,
      },
    })
    .then((res) => res.data);

const getUpcomigStudentSlots = async ({
  userId,
  startDate,
  endDate,
  selectedTimezone,
}: {
  userId?: number;
  startDate?: string;
  endDate?: string;
  selectedTimezone?: string;
}) =>
  axios
    .get(`/student/upcoming-sessions/${userId}`, {
      params: {
        startDate,
        endDate,
        timezone: selectedTimezone,
      },
    })
    .then((res) => res.data);

const getStudentCourses = async ({
  userId,
  filter,
  startDate,
  endDate,
}: {
  userId?: number;
  filter?: string;
  startDate?: string;
  endDate?: string;
}) => {
  const params: { filter?: string; startDate?: string; endDate?: string } = {};
  if (filter) {
    params.filter = filter;
  }
  if (startDate) {
    params.startDate = startDate;
  }
  if (endDate) {
    params.endDate = endDate;
  }
  return axios.get(`/student/get-courses/${userId}`, { params }).then((res) => res.data);
};

const getStudentCourseDetail = async ({
  courseId,
  studentId,
  startDate,
  endDate,
}: {
  courseId?: number;
  studentId?: number;
  startDate?: any;
  endDate?: any;
}) =>
  await axios
    .get(`/student/course-detail`, {
      params: {
        courseId,
        studentId,
        startDate,
        endDate,
      },
    })
    .then((res: any) => res.data);

const getStudentLessonDetails = async ({
  studentId,
  startDate,
  endDate,
}: {
  studentId?: number;
  startDate?: any;
  endDate?: any;
}) =>
  await axios
    .get(`/student/lesson-detail`, { params: { studentId, startDate, endDate } })
    .then((res: any) => res.data);

export {
  getStudentStats,
  getStudentCourses,
  getUpcomigStudentSlots,
  getStudentCourseDetail,
  getStudentLessonDetails,
};
