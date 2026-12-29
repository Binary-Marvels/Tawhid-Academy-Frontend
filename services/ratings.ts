/* eslint-disable implicit-arrow-linebreak */
import { axios } from '../utils/axios';

export const getRatings = async ({
  toUserId,
  skip,
  take,
}: {
  toUserId?: number | null;
  skip?: number;
  take?: number;
}) =>
  axios.get(`/rating?skip=${skip}&take=${take}`, { params: { toUserId } }).then((res) => res.data);

export const getALLRatings = async ({
  toUserId,
  skip,
  take,
}: {
  toUserId?: number | null;
  skip?: number;
  take?: number;
}) =>
  axios
    .get(`/rating/all?skip=${skip}&take=${take}`, { params: { toUserId } })
    .then((res) => res.data);

export const getApprovedRatings = async ({
  toUserId,
  skip,
  take,
}: {
  toUserId?: number | null;
  skip?: number;
  take?: number;
}) =>
  axios
    .get(`/rating/approved?skip=${skip}&take=${take}`, { params: { toUserId } })
    .then((res) => res.data);

export const getRatingDetail = async (id: number | string) =>
  axios.get(`/rating/detail/${id}`).then((res) => res.data);

export const getTeacherRating = async ({ teacherId }: { teacherId: number | null | undefined }) => {
  const response = await axios.get(`/rating/teacher-ratings/${teacherId ?? ''}`);
  return response.data;
};

export const getTeacherRatingReview = async ({
  teacherId,
}: {
  teacherId: number | null | undefined;
}) => {
  const response = await axios.get(`/rating/teacher-rating-review/${teacherId ?? ''}`);
  return response.data;
};
