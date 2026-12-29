/* eslint-disable implicit-arrow-linebreak */
import { axios } from '../utils/axios';

const unsubscribeEmail = async ({
  unsubEmail: email,
}: {
  unsubEmail: string;
}) => await axios.post('/global-event/unsubscribe', { email });

const dummy = () => {};
export { unsubscribeEmail, dummy };
