/* eslint-disable implicit-arrow-linebreak */
/* eslint-disable import/prefer-default-export */

import { axios } from '../utils/axios';

export const getReport = async ({
  skip,
  take,
  usersIds,
  isWorkingHours,
  selectedTimezone,
  isIgnoreArchiveUser,
  startDate,
  endDate,
  orderBy,
  order,
}: {
  skip?: number;
  take?: number;
  usersIds: any;
  isWorkingHours?: any;
  selectedTimezone?: any;
  isIgnoreArchiveUser?: boolean;
  startDate: string | undefined;
  endDate: string | undefined;
  orderBy?: string | undefined;
  order?: string | undefined;
}) =>
  await axios
    .get(
      `/report?skip=${skip}&take=${take}&orderBy=${orderBy}&order=${order}&startDate=${startDate}&endDate=${endDate}&userIds=${JSON.stringify(
        usersIds,
      )}`,
      { params: { isIgnoreArchiveUser, isWorkingHours, selectedTimezone } },
    )
    .then((response) => response.data);

export const downloadReport = async ({
  usersIds,
  isWorkingHours,
  selectedTimezone,
  isIgnoreArchiveUser,
  startDate,
  endDate,
  orderBy,
  order,
}: {
  usersIds: any;
  isWorkingHours?: any;
  selectedTimezone?: any;
  isIgnoreArchiveUser?: boolean;
  startDate: string | undefined;
  endDate: string | undefined;
  orderBy?: string | undefined;
  order?: string | undefined;
}) =>
  await axios
    .get(
      `/report/download?orderBy=${orderBy}&order=${order}&startDate=${startDate}&endDate=${endDate}&userIds=${JSON.stringify(
        usersIds,
      )}`,
      { params: { isIgnoreArchiveUser, isWorkingHours, selectedTimezone } },
      // { responseType: 'blob' },
    )
    .then((response) => response.data);

export const getStats = async ({
  selectedTimezone,
  skip,
  take,
  usersIds,
  isWorkingHours,
  isIgnoreArchiveUser,
  startDate,
  endDate,
  orderBy,
  order,
}: {
  skip: number;
  take: number;
  selectedTimezone: string;
  usersIds: any;
  isWorkingHours?: any;
  isIgnoreArchiveUser?: boolean;
  startDate: string | undefined;
  endDate: string | undefined;
  orderBy: string | undefined;
  order: string | undefined;
}) =>
  await axios
    .get(
      `/report/stats?selectedTimezone=${selectedTimezone}&skip=${skip}&take=${take}&orderBy=${orderBy}&order=${order}&startDate=${startDate}&endDate=${endDate}&userIds=${JSON.stringify(
        usersIds,
      )}`,
      { params: { isIgnoreArchiveUser, isWorkingHours } },
    )
    .then((response) => response.data);

export const getPerformanceReport = async ({
  startDate,
  endDate,
  selectedTimezone,
  ignoreArchivedUsers,
  teacherId,
}: // isWorkingHours,
// skip,
// take,
{
  startDate: string;
  teacherId: number;
  endDate: string;
  selectedTimezone?: string;
  ignoreArchivedUsers?: boolean;
  // isWorkingHours?: any;
  // skip?: number;
  // take?: number;
}) =>
  await axios
    .get(`/report/teacher-performance`, {
      params: {
        startDate,
        endDate,
        selectedTimezone,
        ignoreArchivedUsers,
        teacherId,
        // isWorkingHours,
        // skip,
        // take,
      },
    })
    .then((res: any) => res.data);
export const downloadStats = async ({
  usersIds,
  startDate,
  endDate,
  selectedTimezone,
}: {
  usersIds: any;
  startDate: string | undefined;
  endDate: string | undefined;
  selectedTimezone: string | undefined;
}) =>
  await axios
    .get(
      `/report/download/stats?startDate=${startDate}&endDate=${endDate}&selectedTimezone=${selectedTimezone}&userIds=${JSON.stringify(
        usersIds,
      )}`,
      // { responseType: 'blob' },
    )
    .then((response) => response.data);
export const downloadDemo = async ({
  startDate,
  endDate,
  teacherId,
  studentId,
  isWorkingHours,
  selectedTimezone,
  isIgnoreArchiveUser,
}: {
  startDate: string;
  endDate: string;
  teacherId?: any;
  studentId?: any;
  isWorkingHours?: boolean;
  selectedTimezone?: any;
  isIgnoreArchiveUser?: any;
}) =>
  await axios
    .get(
      `/report/download/demoReport?startDate=${startDate}&endDate=${endDate}&selectedTimezone=${selectedTimezone}&isIgnoreArchiveUser=${isIgnoreArchiveUser}&isWorkingHours=${isWorkingHours}&studentId=${studentId}&teacherId=${teacherId}`,
    )
    .then((response) => response.data);

export const getDemoReport = async ({
  startDate,
  endDate,
  teacherId,
  studentId,
  isWorkingHours,
  selectedTimezone,
  isIgnoreArchiveUser,
  skip,
  take,
  creatorId,
}: {
  skip?: number;
  take?: number;
  startDate: string;
  endDate: string;
  teacherId?: any;
  studentId?: any;
  isWorkingHours?: boolean;
  selectedTimezone?: any;
  isIgnoreArchiveUser?: any;
  creatorId?: any;
}) =>
  await axios
    .get(`/report/demoReport`, {
      params: {
        startDate,
        endDate,
        teacherId,
        studentId,
        isWorkingHours,
        selectedTimezone,
        isIgnoreArchiveUser,
        skip,
        take,
        creatorId,
      },
    })
    .then((res: any) => res.data);
