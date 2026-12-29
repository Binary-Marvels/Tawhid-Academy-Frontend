/* eslint-disable implicit-arrow-linebreak */
import { axios } from '../utils/axios';

const getCompleteSlots = ({ duration, todayInUtc }: { duration: string; todayInUtc: string }) =>
  axios
    .get('/dashboard/complete', { params: { duration, todayInUtc } })
    .then((response: any) => response.data);

// status api
const getDashboardStatus = ({
  teacherId,
  startDate,
  endDate,
}: {
  teacherId?: number | null | undefined;
  startDate: any;
  endDate: any;
}) =>
  axios
    .get('/dashboard/status', {
      params: {
        teacherId,
        startDate,
        endDate,
      },
    })
    .then((response: any) => response.data);

const getDashboardFilters = ({
  selectedTimezone,
  startDate,
  endDate,
}: {
  selectedTimezone: string;
  startDate: any;
  endDate: any;
}) =>
  axios
    .get('/dashboard/filters', {
      params: { selectedTimezone, startDate, endDate },
    })
    .then((response: any) => response.data);

const UnviewedUnpaidSlots = async () =>
  await axios.get('/slot/unpaid-or-warnings/unviewed').then((response: any) => response.data);

const getUnpaidSlots = async ({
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
      `/slot/unpaid/all?teacherId=${teacherId}&skip=${skip}&take=${take}&&startDate=${startDate}&endDate=${endDate}`,
    )
    .then((response: any) => response.data);

const getWarnings = async ({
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
      `/warning/all?teacherId=${teacherId}&skip=${skip}&take=${take}&&startDate=${startDate}&endDate=${endDate}`,
    )
    .then((response: any) => response.data);

const MakeViewUnpaidslot = async (unpaidSlotId: number) =>
  await axios.patch(`/slot/unpaid/${unpaidSlotId}`).then((response: any) => response.data);

const MarkWarningAsViewed = async (warningId: number) =>
  await axios.patch(`/warning/unview/${warningId}`).then((response: any) => response.data);

const CreateWarning = async (data: any) =>
  await axios.post(`/warning`, data).then((response: any) => response.data);

const GetAllWarnings = async ({ teacherId }: any) =>
  await axios
    .get(`/warning/all?teacherId=${teacherId}`, teacherId)
    .then((response: any) => response.data);

const DeleteWarning = async (warningId: number) =>
  await axios.delete(`/warning/${warningId}/delete`).then((response: any) => response.data);

export {
  getCompleteSlots,
  getDashboardFilters,
  getDashboardStatus,
  UnviewedUnpaidSlots,
  MakeViewUnpaidslot,
  getUnpaidSlots,
  MarkWarningAsViewed,
  CreateWarning,
  GetAllWarnings,
  getWarnings,
  DeleteWarning,
};
