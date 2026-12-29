/* eslint-disable implicit-arrow-linebreak */
import { axios } from '../utils/axios';

export const transferSlots = async ({
  data,
  reasonInput,
}: {
  data: any;
  reasonInput: string;
}) =>
  await axios
    .patch(`/transfer/shift-slots?reason=${reasonInput}`, data)
    .then((res: any) => res.data);

export const post = async (data: any) =>
  await axios.patch('/slot', data).then((res: any) => res.data);
