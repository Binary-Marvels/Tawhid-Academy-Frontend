/* eslint-disable implicit-arrow-linebreak */
/* eslint-disable import/prefer-default-export */
import { axios } from '../utils/axios';

export const getTeacherProfile = async ({
  teacherId,
  startDate,
  endDate,
  selectedTimezone,
}: {
  teacherId: null | number | undefined;
  startDate: any;
  endDate: any;
  selectedTimezone: any;
}) =>
  await axios
    .get(
      `/teacher/profile/${teacherId}?startDate=${startDate}&endDate=${endDate}&selectedTimezone=${selectedTimezone}`,
    )
    .then((res: any) => res.data);

export const getUpcomingSlotsTeacher = async ({
  teacherId,
  timezone,
  viewAll,
}: {
  teacherId: null | number | undefined;
  timezone: string;
  viewAll?: any;
}) =>
  await axios
    .get(`/slot/upcoming/${teacherId}?timezone=${timezone}&viewAll=${viewAll}`)
    .then((res: any) => res.data);

export const getActiveStudents = async ({
  teacherId,
  skip,
  take,
  startDate,
  endDate,
}: {
  teacherId: number;
  skip: number;
  take: number;
  startDate: any;
  endDate: any;
}) =>
  await axios
    .get(
      `/student/assigned-active-student?teacherId=${teacherId}&skip=${skip}&take=${take}&startDate=${startDate}&endDate=${endDate}`,
    )
    .then((res: any) => res.data);

export const getViewTeacherProfile = async (userId: string) =>
  await axios.get(`/teacher/profile/${userId}`);
