/* eslint-disable import/prefer-default-export */
import { axios } from '../utils/axios';

export interface SessionNoteType {
  id?: number;
  title: string;
  description: string;
  tag: string;
  createdAt?: string;
  lessonAttemptId?: number;
}
export interface StartSession {
  slotId: number;
  addDate: string;
  addTimeStart: string;
  addTimeEnd: string;
  users: any[];
  slotType: string;
  slotStatus: string;
  timezone: string;
  courseId?: number;
  demoCourseId?: number;
  lessonId: number;
  mushafId?: number;
}
export interface GetSessionNotesResponse {
  sessionNotes: SessionNoteType[];
  count: number;
  nextFrom: number | false;
}
export const createSessionNote = async (data: SessionNoteType) => axios.post(`/session/notes`, data).then((res) => res.data);
export const updateSessionNote = async (data: SessionNoteType) => axios.patch(`/session/notes/${data?.id}`, data).then((res) => res.data);
export const getSessionNoteById = async (id: number) => axios.get(`/session/notes/${id}`).then((res) => res.data);
export const getSessionNotes = async ({
  skip,
  take,
  lessonAttemptId,
}: {
  skip: number;
  take: number;
  lessonAttemptId: number;
}) => {
  const res = await axios.get<GetSessionNotesResponse>(
    `/session/notes?lessonAttemptId=${lessonAttemptId}&skip=${skip}&take=${take}`,
  );
  return res.data;
};
export const deleteSessionNote = async (noteId: number | undefined) => await axios.delete(`/session/notes/${Number(noteId)}`).then((res: any) => res.data);

export const startSession = async (data: StartSession | null) => axios.post(`/session/start`, data).then((res) => res.data);

export const completeDemoCourse = async ({
  demoCourseId,
  studentId,
  teacherId,
}: {
  demoCourseId: number | null;
  studentId: number | null;
  teacherId: number | null;
}) => axios
    .patch(`/session/demo-complete`, { demoCourseId, studentId, teacherId })
    .then((res) => res.data);
