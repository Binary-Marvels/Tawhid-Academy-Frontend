/* eslint-disable implicit-arrow-linebreak */
import { message } from 'antd';
import { axios } from '../utils/axios';
import { slotsFromTo } from '../utils/calender.utils';

export interface CreateSlotInterface {
  courseId: number;
  mushafId?: number;
  addDate: string;
  addTimeStart: string;
  slotTimeStart: string;
  slotTimeEnd: string;
  addTimeEnd: string;
  repeat: string;
  timezone: string;
  slotType: string;
  notes?: string;
  users: Users;
}

export interface Users {
  id: number;
}

export const getCalenderSlots = async ({
  id,
  view,
  dataFrom,
  userTimezone,
  viewCalAs,
}: {
  id: number;
  view: string;
  dataFrom?: string;
  userTimezone?: string;
  viewCalAs: string | null;
}) => {
  if (!dataFrom) {
    message.error({
      content: 'dataFrom is required!',
      style: {
        width: 600,
        margin: 'auto',
        textAlign: 'center',
        marginTop: '55px',
      },
    });
    return null;
  }
  const { startDate, endDate } = slotsFromTo({ dataFrom, view, userTimezone });

  return await axios
    .get(`/slot/${id}`, {
      params: {
        startDate,
        endDate,
        userTimezone,
        viewCalAs,
      },
    })
    .then((res: any) => res.data);
};

export const getSlotHistory = async ({
  id,
  skip,
  take,
}: {
  id: number;
  skip: number;
  take: number;
}) =>
  await axios
    .get(`/slot-history?slotId=${id}`, {
      params: {
        skip,
        take,
      },
    })
    .then((res: any) => res.data);

export const createSlot = async (data: any) =>
  await axios.post('/slot', data).then((res: any) => res.data);

export const updateSlot = async (data: any) =>
  await axios.patch('/slot', data).then((res: any) => res.data);

//  get  teacher for calender
export const getTeacher = async ({
  search,
  skip,
  take,
  isIgnoreArchiveUser,
  selectedTimezone,
}: {
  search: string;
  skip: number;
  take: number;
  isIgnoreArchiveUser?: boolean;
  selectedTimezone?: boolean;
}) =>
  await axios
    .get('/teacher', {
      params: {
        skip,
        take,
        search,
        ignoreArchivedUsers: isIgnoreArchiveUser,
        selectedTimezone,
      },
    })
    .then((res: any) => res.data);
