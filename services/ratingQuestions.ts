import { axios } from '../utils/axios';

export const addRatingQuestions = async (data: any) => {
  const response = await axios.post('/rating/question', data);
  return response.data;
};

export const getRatingQuestions = async () => {
  const response = await axios.get('/rating/questions');
  return response?.data;
};

export const deleteRatingQuestion = async (id: string) => {
  const response = await axios.delete(`/rating/question/${id}`);
  return response.data;
};

export const updateRatingQuestion = async (id: string, data: any) => {
  const response = await axios.patch(`/rating/question/${id}`, { title: data });
  return response.data;
};
