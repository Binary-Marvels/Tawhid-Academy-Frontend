/* eslint-disable implicit-arrow-linebreak */
import { axios } from "../utils/axios";

export const addLibraryBook = async (data: any) =>
  await axios.post("/library", data).then((res: any) => res.data);

export const deleteLibraryBook = async (id: string) =>
  axios.delete(`/library/book/${id}`).then((res) => res.data);

export const getLibraryBook = async ({ id }: { id: string; }) =>
  axios
    .get(`/library/book/${id}`)
    .then((res) => res.data);

export const updateLibraryBook = async (id: number, data: any) =>
  axios.patch(`/library/book/${id}`, data).then((res) => res.data);

export const getLibraryBooks = async ({
  skip,
  take,
  pagination = "true",
}: {
  skip: number;
  take: number;
  pagination?: string;
}) =>
  axios
    .get(`/library/books`, {
      params: {
        skip,
        take,
        pagination,
      },
    })
    .then((res) => res.data);

export const getPopularLibraryBooks = async ({
  skip,
  take,
  pagination = "true",
}: {
  skip: number;
  take: number;
  pagination?: string;
}) =>
  axios
    .get(`/library/book/popular`, {
      params: {
        skip,
        take,
        pagination,
      },
    })
    .then((res) => res.data);

export const getStudentLibraryBooks = async ({
  isCurrent,
  isSaved,
}: {
  isCurrent?: boolean;
  isSaved?: boolean;
}) => {
  const params: any = {};
  if (isCurrent !== undefined) params.isCurrent = isCurrent;
  if (isSaved !== undefined) params.isSaved = isSaved;
  return axios
    .get(`/library/books/student`, { params })
    .then((res) => res.data);
};

export const saveLibraryBook = async (id: number) =>
  axios.post(`/library/book/save/${id}`).then((res) => res.data);

export const unsaveLibraryBook = async (id: number) =>
  axios.post(`/library/book/unsave/${id}`).then((res) => res.data);

export const startReadingLibraryBook = async (id: number) =>
  axios.post(`/library/book/start-reading/${id}`).then((res) => res.data);

export const completeReadingLibraryBook = async (id: number) =>
  axios.post(`/library/book/complete-reading/${id}`).then((res) => res.data);

export const ProgressLibraryBook = async (id: number, lastPage: number) =>
  axios.patch(`/library/book/progress/${id}`, { lastPage }).then((res) => res.data);

export const CompleteReadingLibraryBook = async (id: number) =>
  axios.post(`/library/book/complete-reading/${id}`).then((res) => res.data);
