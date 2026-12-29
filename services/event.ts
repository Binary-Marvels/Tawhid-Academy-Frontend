import { axios } from '../utils/axios';

const event = async (data: any) => await axios.post("/global-event", data).then((res: any) => res.data);

export default event;
