/* eslint-disable max-len */
/* eslint-disable implicit-arrow-linebreak */
import { axios } from '../utils/axios';

export const getLogs = async ({
  skip,
  take,
  actions,
  usersIds,
  startDate,
  endDate,
  studentId,
}: {
  skip: number;
  take: number;
  actions: any;
  usersIds: any;
  studentId?: any;
  startDate: string | undefined;
  endDate: string | undefined;
}) =>
  await axios
    .get(
      `/logs?skip=${skip}&take=${take}&startDate=${startDate}&endDate=${endDate}&studentId=${studentId}&userIds=${JSON.stringify(
        usersIds,
      )}&actions=${JSON.stringify(actions)}`,
    )
    .then((response) => response.data);

export const getPerformsActionsUsers = async ({
  debounceSearchTerm,
  take,
  skip,
}: {
  debounceSearchTerm: string;
  take: number;
  skip: number;
}) =>
  await axios
    .get(
      `/user/action-performer?skip=${skip}&take=${take}&search=${debounceSearchTerm}`,
    )
    .then((response) => response.data);

export const getEmailLogs = async ({
  skip,
  take,
  status,
  usersId,
  startDate,
  endDate,
}: {
  skip?: number;
  take?: number;
  status?: string | null;
  usersId?: number | null;
  startDate?: string;
  endDate?: string;
}) => {
  // Construct query parameters
  const params: any = {
    ...(skip && { skip }),
    ...(take && { take }),
    ...(status && { status }),
    ...(usersId && { userId: usersId }),
    ...(startDate && { startDate }),
    ...(endDate && { endDate }),
  };

  // Make the API call with query parameters
  const response = await axios.get('/emailLog', { params });
  return response.data;
};

export const getEmailLogsForGraph = async (duration:string) =>
  await axios.get(`/emailLog/graph?duration=${duration}`).then((res: any) => res.data);

export const getLmsLogs = async ({
  skip,
  take,
  actions,
  usersIds,
  startDate,
  endDate,
}: {
  skip: number;
  take: number;
  actions?: any;
  usersIds?: any;
  startDate?: string;
  endDate?: string;
}) => {
  const params: any = {
    skip,
    take,
    ...(actions && { actions: JSON.stringify(actions) }),
    ...(usersIds && { userIds: JSON.stringify(usersIds) }),
    ...(startDate && { startDate }),
    ...(endDate && { endDate }),
  };
  return axios.get('/logs/lms', { params }).then((res) => res.data);
};
