/* eslint-disable implicit-arrow-linebreak */
import { message } from 'antd';
import { axios } from '../utils/axios';
import { EditUserInterface } from '../components/EditProfile/EditProfile.interface';

export const getUserByID = async ({ userId }: { userId: string | undefined }) =>
  await axios.get(`/user/${Number(userId)}`).then((res: any) => res.data);

export const getEnrllementByUserId = async ({
  userId,
  startDate,
  endDate,
}: {
  userId: string | undefined;
  startDate?: any;
  endDate?: any;
}) => {
  const params = {
    ...(startDate && { startDate }),
    ...(endDate && { endDate }),
  };

  return await axios
    .get(`/user/enrollments/${Number(userId)}`, { params })
    .then((res: any) => res.data);
};

export const changePassword = async ({ userId, data }: { userId: string | undefined; data: any }) =>
  await axios.post(`/auth/reset-password/user/${userId}`, data).then((res: any) => res.data);

export const changeDp = async ({ userId, data }: { userId: string | undefined; data: any }) =>
  await axios.post(`/auth/dp/${Number(userId)}`, data).then((res: any) => res.data);

//  DELETE Doc Api
export const deleteDocumnent = async ({
  fileId,
  userId,
}: {
  fileId: number;
  userId: number | undefined;
}) => {
  if (userId === undefined) {
    message.warning({
      content: 'userId is required!',
      style: {
        marginTop: '55px',
      },
    });
    return;
  }

  // eslint-disable-next-line consistent-return
  return await axios
    .delete('/doc', {
      params: {
        fileId,
        userId,
      },
    })
    .then((res: any) => res.data);
};

// add documnet api
export const addDocument = async ({
  userName,
  data,
}: {
  userName: string | undefined;
  data: any;
}) => await axios.post(`/doc/add/${userName}`, data).then((res: any) => res.data);

//  edit Profile Api
export const editProfile = async ({ data }: { data: EditUserInterface }) =>
  axios.post(`/auth/update-profile`, data).then((res: any) => res.data);

export const deleteAssignedCourses = async ({ data }: { data: any }) =>
  axios.post(`/auth/delete-assigned-courses`, data).then((res: any) => res.data);

export const mainScheduler = async () =>
  await axios.get('/user/main-scheduler').then((res: any) => res.data);

export const archiveUser = async ({ userId, data }: { userId: number | undefined; data: any }) =>
  axios.patch(`/user/archived-status/${Number(userId)}`, data).then((res: any) => res.data);

export const teachers = async ({
  search,
  skip,
  take,
  isFeatured,
  courseId,
  subjectId,
  demoCourseId,
  mushafId,
}: {
  search?: string;
  skip?: number;
  take?: number;
  courseId?: number;
  demoCourseId?: number;
  mushafId?: number;
  subjectId?: number;
  isFeatured?: boolean;
}) =>
  await axios
    .get('/user/teachers', {
      params: {
        skip,
        take,
        search,
        isFeatured,
        courseId,
        subjectId,
        demoCourseId,
        mushafId,
      },
    })
    .then((res: any) => res.data);

export const getTotalTeachers = async ({
  ignoreArchivedUsers,
}: {
  ignoreArchivedUsers?: boolean;
}) =>
  await axios
    .get('/user/total-teachers', { params: { ignoreArchivedUsers } })
    .then((res: any) => res.data);

export const getEnrollements = async ({
  courseId,
  skip,
  take,
  search,
}: {
  courseId?: string;
  skip: string;
  take: string;
  search?: string;
}) =>
  axios
    .get(`/course/${courseId}/enrollments`, {
      params: {
        skip,
        take,
        search,
      },
    })
    .then((res) => res.data);

export const scheduler = async () =>
  await axios.get('/user/scheduler').then((res: any) => res.data);

//  user Delete api
export const deleteUserById = async ({ userId, timezone }: { userId: number; timezone?: string }) =>
  await axios
    .delete(`/user/delete/${userId}`, {
      params: { selectedTimezone: timezone },
    })
    .then((res: any) => res.data);

// user get / me api
export const getUserMe = async () => await axios.get(`/user/me`).then((res: any) => res.data);

// avaialableUsers
export const getAvailableUser = async ({
  slotTimeStart,
  userRoles,
  slotTimeEnd,
  addDate,
  search,
  timezone,
  offset,
  addTimeStart,
  addTimeEnd,
  repetitionValue,
  studentId,
  userId,
  courseId,
  slotType,
}: {
  slotTimeStart: string | null;
  userRoles: string[];
  slotTimeEnd: string | null;
  addDate: string | null;
  search: string | null;
  timezone: string;
  offset?: any;
  addTimeStart: any;
  addTimeEnd: any;
  repetitionValue: any;
  studentId?: number;
  userId?: number;
  courseId?: number;
  slotType?: string;
}) => {
  const params = {
    userRoles,
    search,
    slotTimeStart,
    slotTimeEnd,
    addDate,
    timezone,
    offset,
    addTimeStart,
    addTimeEnd,
    repetitionValue,
    studentId,
    userId,
    slotType,
    courseId,
  };
  return await axios.get(`/user/available-users`, { params }).then((res) => res.data);
};
export const getAvailableUserForTransfer = async ({
  slotTimeStart,
  userRoles,
  slotTimeEnd,
  addDate,
  search,
  linkedSlots,
  timezone,
  offset,
  addTimeStart,
  selectedDate,
  addTimeEnd,
  repetitionValue,
  studentId,
  userId,
}: {
  slotTimeStart: string | null;
  userRoles: string[];
  linkedSlots: any;
  slotTimeEnd: string | null;
  selectedDate: any;
  addDate: string | null;
  search: string | null;
  timezone: string;
  offset?: any;
  addTimeStart: any;
  addTimeEnd: any;
  repetitionValue: any;
  studentId?: number;
  userId?: number;
}) => {
  const params = {
    userRoles,
    search,
    slotTimeStart,
    slotTimeEnd,
    addDate,
    timezone,
    offset,
    addTimeStart,
    selectedDate,
    linkedSlots,
    addTimeEnd,
    repetitionValue,
    studentId,
    userId,
  };
  return await axios.get(`/transfer/available-users`, { params }).then((res) => res.data);
};

export const getSlotsbyTeacherId = async ({
  teacherId,
  todayDate,
  studentId,
  skip,
  take,
}: {
  skip: number;
  take: number;
  teacherId: number | any;
  todayDate: string;
  studentId: number | null;
}) => {
  const params = {
    todayDate,
    teacherId,
    studentId,
  };

  return await axios
    .get(`/transfer/get-slots?skip=${skip}&take=${take}`, { params })
    .then((res: any) => res.data);
};
