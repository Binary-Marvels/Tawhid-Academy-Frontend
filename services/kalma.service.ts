/* eslint-disable implicit-arrow-linebreak */
import { axios } from '../utils/axios';

export interface KalmaItem {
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
  KalmaAttempts?: { id?: number; status?: string; completedAt?: string | null }[];
}

export interface GetKalmasResponse {
  kalmas: KalmaItem[];
  count: number;
  nextFrom: boolean;
  lastCompletedId?: number | null;
}

export const addKalma = async (data: any) =>
  await axios.post('/kalma', data).then((res: any) => res.data);

export const updateKalma = async ({ kalmaId, data }: { kalmaId: number; data: any }) =>
  await axios.patch(`/kalma/${kalmaId}`, data).then((res: any) => res.data);

export const deleteKalma = async (kalmaId: number | undefined) =>
  await axios.delete(`/kalma/${Number(kalmaId)}`).then((res: any) => res.data);

export const getKalmaById = async (kalmaId: number): Promise<KalmaItem> =>
  axios.get(`/kalma/${kalmaId}`).then((res) => res.data.kalma ?? res.data);

export const getKalmas = async ({
  skip,
  take,
  search,
}: {
  skip?: number;
  take?: number;
  search?: string;
} = {}): Promise<GetKalmasResponse> => {
  const params = new URLSearchParams({});

  if (skip !== undefined) params.append('skip', skip.toString());
  if (take !== undefined) params.append('take', take.toString());
  if (search !== undefined) params.append('search', search.toString());

  return axios.get(`/kalma?${params.toString()}`).then((res) => res.data);
};

export const getSessionKalmas = async ({
  skip,
  take,
  studentId,
  search,
}: {
  skip?: number;
  take?: number;
  studentId?: number;
  search?: string;
} = {}): Promise<GetKalmasResponse> => {
  const params = new URLSearchParams({});

  if (skip !== undefined) params.append('skip', skip.toString());
  if (take !== undefined) params.append('take', take.toString());
  if (search !== undefined) params.append('search', search.toString());
  if (studentId !== undefined) params.append('studentId', studentId.toString());

  return axios.get(`/kalma/session-kalmas?${params.toString()}`).then((res) => res.data);
};

export const completeKalma = async ({
  kalmaId,
  lessonAttemptId,
  slotId,
  kalmaAttemptId,
}: {
  kalmaId: number | string;
  lessonAttemptId?: number | string;
  // a Mushaf session, which has no lesson attempt
  slotId?: number | string;
  kalmaAttemptId?: number | string;
}) => {
  const payload: any = {
    kalmaId,
    lessonAttemptId,
    slotId,
  };

  if (kalmaAttemptId) {
    payload.kalmaAttemptId = kalmaAttemptId;
  }
  const res = await axios.post(`/kalma/complete`, payload);
  return res.data;
};

export const retakeKalma = async ({
  lessonAttemptId,
  slotId,
  kalmaAttemptId,
}: {
  lessonAttemptId?: number | string;
  // a Mushaf session, which has no lesson attempt
  slotId?: number | string;
  kalmaAttemptId: number | string;
}) => {
  const res = await axios.post(`/kalma/retake`, {
    lessonAttemptId,
    slotId,
    kalmaAttemptId,
  });
  return res.data;
};

export const getKalmasByStudentId = async ({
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
  const res = await axios.get(`/kalma/by-student/${studentId}`, { params });
  return res.data;
};

export const getRecentlyCompletedKalmas = async ({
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
  const res = await axios.get('/kalma/recently-completed', { params });
  return res.data;
};

export const getKalmaStats = async ({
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
  const res = await axios.get('/kalma/kalma-stats', { params });
  return res.data;
};
