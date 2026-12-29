/* eslint-disable max-len */
import { axios } from '../utils/axios';

export const submitTeacherRating = async (data: any) => {
  const response = await axios.post('/rating/submit', data);
  return response.data;
};

export const systemRating = async (selected: any, feedback: string) => {
  const response = await axios.post('/rating/system', { type: selected, comment: feedback });
  return response.data;
};

export const studentRatingApprove = async ({ ratingId, status }:{ ratingId: any, status: string }) => {
  const response = await axios.post(`/rating/update-status/${ratingId}`, { status });
  return response.data;
};

export const getUsersFeedback = async ({
  skip,
  take,
  userId,
  startDate,
  endDate,
}: {
  skip: number;
  take: number;
  userId: any;
  startDate: any;
  endDate: any;
}) => {
  const params: any = { skip, take };
  if (userId) params.userId = userId;
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;

  const response = await axios.get('/rating/system', {
    params,
  });
  return response.data;
};
