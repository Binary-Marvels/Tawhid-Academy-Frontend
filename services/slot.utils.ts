/* eslint-disable implicit-arrow-linebreak */
import { axios } from '../utils/axios';

const deleteSlots = async ({
  slotId,
  deleteTill,
  slotDate,
  slotStartTime,
  slotEndTime,
  reason,
}: {
  slotId: number;
  deleteTill: string;
  slotDate: string;
  slotStartTime: string;
  slotEndTime: string;
  reason?: string;
}) => {
  const params = {
    deleteTill,
    slotDate,
    slotStartTime,
    slotEndTime,
    reason,
  };
  return await axios.delete(`/slot/${slotId}`, { params }).then((res: any) => res.data);
};

const deleteStudentSlots = async ({
  userId,
  deleteFrom,
  reason,
  timezone,
}: {
  userId: number;
  deleteFrom: string;
  reason?: string;
  timezone?: string;
}) => {
  const data = {
    deleteFrom,
    userId,
    reason,
    timezone,
  };
  return await axios
    .delete(`/slot/student-slot-delete?reason=${reason}`, { data })
    .then((res: any) => res.data);
};

const updateBulk = async (data: any) =>
  await axios.patch('/slot/bulk-slot', data).then((res: any) => res.data);

const getSlotById = ({
  slotId,
  previousLessonId,
  previousLesson,
  nextLesson,
  previousUnitId,
  lessonId,
}: {
  slotId: number;
  previousLessonId?: any;
  previousLesson?: boolean;
  nextLesson?: boolean;
  previousUnitId: any;
  lessonId: number | undefined;
}) =>
  axios
    .get(`/slot/slot-by-id/${slotId}`, {
      params: {
        previousLessonId,
        previousLesson,
        nextLesson,
        previousUnitId,
        ...(lessonId && { lessonId }),
      },
    })
    .then((res) => res.data);

const getSlotCalenderById = ({
  slotId,
  startDate,
  endDate,
  userTimezone,
  userId,
}: {
  slotId: number;
  startDate: string;
  endDate: string;
  userTimezone: string;
  userId: number;
}) =>
  axios
    .get(`/slot/getSlotForCalendar`, {
      params: {
        slotId,
        startDate,
        endDate,
        userTimezone,
        userId,
      },
    })
    .then((res) => res.data);

const completeSlot = async (data: any) =>
  axios
    .patch(`slot/update-course/${data?.slotId}`, {
      newCourseId: data?.newCourseId,
      newTeacherId: data?.newTeacherId,
    })
    .then((res) => res.data);

const getAttendance = async ({
  startDate,
  endDate,
  studentId,
  teacherId,
  status,
  classType,
  take = 20,
  skip = 0,
}: {
  startDate: string;
  endDate: string;
  studentId?: number;
  teacherId?: number;
  status?: string;
  classType?: string;
  take?: number;
  skip?: number;
}) =>
  await axios
    .get('/slot/attendance', {
      params: {
        startDate,
        endDate,
        ...(studentId ? { studentId } : {}),
        ...(teacherId ? { teacherId } : {}),
        ...(status ? { status } : {}),
        ...(classType ? { classType } : {}),
        take,
        skip,
      },
    })
    .then((res) => res.data);

const getAttendanceStats = async ({
  startDate,
  endDate,
  studentId,
  teacherId,
  status,
  classType,
}: {
  startDate: string;
  endDate: string;
  studentId?: number;
  teacherId?: number;
  status?: string;
  classType?: string;
}) =>
  await axios
    .get('/slot/attendance-stats', {
      params: {
        startDate,
        endDate,
        ...(studentId ? { studentId } : {}),
        ...(teacherId ? { teacherId } : {}),
        ...(status ? { status } : {}),
        ...(classType ? { classType } : {}),
      },
    })
    .then((res) => res.data);

// eslint-disable-next-line object-curly-newline
export {
  deleteSlots,
  deleteStudentSlots,
  updateBulk,
  getSlotById,
  completeSlot,
  getSlotCalenderById,
  getAttendance,
  getAttendanceStats,
};
