/* eslint-disable implicit-arrow-linebreak */
import { axios } from '../utils/axios';

const getNotifications = async ({
  skip,
  take,
}: {
  skip: number;
  take: number;
}) =>
  await axios
    .get(`/notification`, { params: { skip, take } })
    .then((res: any) => res.data);

const getNotificationsUpdates = async ({
  skip,
  take,
}: {
  skip: number;
  take: number;
}) =>
  await axios
    .get(`/notification/update`, { params: { skip, take } })
    .then((res: any) => res.data);

const getUnseenNotificationscount = async () =>
  await axios
    .get(`/notification/unseen-notifications-count`)
    .then((res: any) => res.data);

export {
  getNotifications,
  getUnseenNotificationscount,
  getNotificationsUpdates,
};
