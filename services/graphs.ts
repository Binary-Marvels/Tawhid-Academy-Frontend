/* eslint-disable import/prefer-default-export */
/* eslint-disable implicit-arrow-linebreak */
import dayjs from 'dayjs';
import { axios } from '../utils/axios';

export const getTeacherSalaries = async (selectedYear?: any | null) => {
  const year = selectedYear ? selectedYear.year() : dayjs().year();
  return await axios
    .get(`/analytics/teacher-salaries-graph?year=${year}`)
    .then((res: any) => res.data);
};

export const getStudentStatuses = async (duration: string) =>
  await axios
    .get(`/analytics/demo-status?duration=${duration}`)
    .then((res: any) => res.data);

export const getuserByRole = async () =>
  await axios.get('/analytics/user-roles').then((res: any) => res.data);

export const getTopPerformingCourses = async () =>
  await axios.get('/course/topCourses').then((res: any) => res.data);

export const getTopPerformingTeachers = async () =>
  await axios.get('/teacher/topTeachers').then((res: any) => res.data);

export const getTopPerformingStudents = async () =>
  await axios.get('/student/topStudents').then((res: any) => res.data);
