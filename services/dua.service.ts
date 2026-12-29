/* eslint-disable implicit-arrow-linebreak */
import { axios } from '../utils/axios';

export interface DuaItem {
  id: number;
  title: string;
  arabic: string;
  translation: string;
  point?: number;
  imageId?: number;
  sequence?: number;
  Image?: { id?: number; url: string; mimeType?: string };
  subtitle?: string | null;
  transliteration?: string | null;
  Audio?: { url: string; mimeType?: string } | null;
  /** Latest attempt only; sent by the by-student list (students). */
  DuaAttempts?: { id?: number; status?: string; completedAt?: string | null }[];
}

export interface GetDuasResponse {
  duas: DuaItem[];
  count: number;
  nextFrom: boolean;
  lastCompletedId?: number | null;
}

export const addDua = async (data: any) =>
  await axios.post('/dua', data).then((res: any) => res.data);

export const updateDua = async ({ duaId, data }: { duaId: number; data: any }) =>
  await axios.patch(`/dua/${duaId}`, data).then((res: any) => res.data);

export const deleteDua = async (duaId: number | undefined) =>
  await axios.delete(`/dua/${Number(duaId)}`).then((res: any) => res.data);

export const getDuaById = async (duaId: number): Promise<DuaItem> =>
  axios.get(`/dua/${duaId}`).then((res) => res.data.dua ?? res.data);

export const getDuas = async ({
  skip,
  take,
  search,
}: {
  skip?: number;
  take?: number;
  search?: string;
} = {}): Promise<GetDuasResponse> => {
  const params = new URLSearchParams({});

  if (skip !== undefined) params.append('skip', skip.toString());
  if (take !== undefined) params.append('take', take.toString());
  if (search !== undefined) params.append('search', search.toString());

  return axios.get(`/dua?${params.toString()}`).then((res) => res.data);
};

export const getSessionDuas = async ({
  skip,
  take,
  studentId,
  search,
}: {
  skip?: number;
  take?: number;
  studentId?: number;
  search?: string;
} = {}): Promise<GetDuasResponse> => {
  const params = new URLSearchParams({});

  if (skip !== undefined) params.append('skip', skip.toString());
  if (take !== undefined) params.append('take', take.toString());
  if (search !== undefined) params.append('search', search.toString());
  if (studentId !== undefined) params.append('studentId', studentId.toString());

  return axios.get(`/dua/session-duas?${params.toString()}`).then((res) => res.data);
};

export const completeDua = async ({
  duaId,
  lessonAttemptId,
  slotId,
  duaAttemptId,
}: {
  duaId: number | string;
  lessonAttemptId?: number | string;
  // a Mushaf session, which has no lesson attempt
  slotId?: number | string;
  duaAttemptId?: number | string;
}) => {
  const payload: any = {
    duaId,
    lessonAttemptId,
    slotId,
  };

  if (duaAttemptId) {
    payload.duaAttemptId = duaAttemptId;
  }
  const res = await axios.post(`/dua/complete`, payload);
  return res.data;
};

export const retakeDua = async ({
  lessonAttemptId,
  slotId,
  duaAttemptId,
}: {
  lessonAttemptId?: number | string;
  // a Mushaf session, which has no lesson attempt
  slotId?: number | string;
  duaAttemptId: number | string;
}) => {
  const res = await axios.post(`/dua/retake`, {
    lessonAttemptId,
    slotId,
    duaAttemptId,
  });
  return res.data;
};

export const getRecentlyCompletedDuas = async ({
  studentId,
  skip,
  take,
  startDate,
  endDate,
}: {
  studentId: string | number;
  skip?: number;
  take?: number;
  startDate?: any;
  endDate?: any;
}) => {
  const params = {
    studentId,
    ...(skip !== undefined && { skip }),
    ...(take !== undefined && { take }),
    ...(startDate && { startDate }),
    ...(endDate && { endDate }),
  };
  const res = await axios.get('/dua/recently-completed', { params });
  return res.data;
};

export const getDuaStats = async ({
  studentId,
  startDate,
  endDate,
}: {
  studentId: string | number;
  startDate?: any;
  endDate?: any;
}) => {
  const params = {
    studentId,
    ...(startDate && { startDate }),
    ...(endDate && { endDate }),
  };
  const res = await axios.get('/dua/dua-stats', { params });
  return res.data;
};

export const getDuasByStudentId = async ({
  studentId,
  skip,
  take,
  search,
  startDate,
  endDate,
  status,
}: {
  studentId: string | number;
  skip?: number;
  take?: number;
  search?: string;
  startDate?: any;
  endDate?: any;
  status?: string;
}) => {
  const params = {
    ...(search && { search }),
    ...(skip !== undefined && { skip }),
    ...(take !== undefined && { take }),
    ...(startDate && { startDate }),
    ...(endDate && { endDate }),
    ...(status && { status }),
  };
  const res = await axios.get(`/dua/by-student/${studentId}`, { params });
  return res.data;
};
