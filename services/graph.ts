/* eslint-disable implicit-arrow-linebreak */
/* eslint-disable import/prefer-default-export */
import { axios } from '../utils/axios';

export const activeUsers = async ({
  isDashboard,
}: {
  isDashboard?: boolean;
}) => {
  const params = {
    isDashboard,
  };
  return await axios
    .get('/analytics/active-users', { params })
    .then((res: any) => res.data);
};

export const completeRCD = async () =>
  await axios.get('/analytics/complete-rcd').then((res: any) => res.data);

export const otherStatusSlots = async () =>
  await axios.get('/analytics/other-status-slots').then((res: any) => res.data);

export const studentByTimezone = async () =>
  await axios.get('/student/by-timezone').then((res: any) => res.data);
