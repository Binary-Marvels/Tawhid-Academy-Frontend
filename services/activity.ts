import { axios } from '../utils/axios';

export interface ActivityResponse {
  id: number;
  title: string;
  description: string;
  updatedAt?: string;
  point?: number;
  tag?: string;
  imageId?: number;
  Image?: { id: number; url: string };
  ActivitySequence?: { id: number }[];
}

export interface ActivityDetailResponse {
  id: number;
  title: string;
  description: string;
  point?: number;
  tag?: string;
  embeddedIframeHtml?: string;
  imageId?: number;
  ActivitySequence?: { Lesson: { id: number; title: string } }[];
  DemoCourse?: { id: number; title: string }[];
  Image?: { id: number; url: string };
}

export interface GetActivitiesResponse {
  activities: ActivityResponse[];
  count: number;
  nextFrom: boolean;
}

export const getActivities = async ({
  skip,
  take,
  search,
  courseId,
  unitId,
  lessonId,
  demoCourseId,
  all,
}: {
  skip?: number;
  take?: number;
  search?: string;
  courseId?: number;
  unitId?: number;
  lessonId?: number;
  // only the activities linked to this demo course
  demoCourseId?: number;
  // every activity, also for teachers (who otherwise get only their lessons' activities)
  all?: boolean;
}): Promise<GetActivitiesResponse> => {
  const params = new URLSearchParams();

  if (skip !== undefined) params.append('skip', skip.toString());
  if (take !== undefined) params.append('take', take.toString());
  if (search) params.append('search', search);
  if (courseId !== undefined) params.append('courseId', courseId.toString());
  if (unitId !== undefined) params.append('unitId', unitId.toString());
  if (lessonId !== undefined) params.append('lessonId', lessonId.toString());
  if (demoCourseId !== undefined) params.append('demoCourseId', demoCourseId.toString());
  if (all) params.append('all', 'true');

  return axios.get(`/activity?${params.toString()}`).then((res) => res.data);
};

export const getActivitiesByLesson = async ({
  lessonId,
  studentId,
}: {
  lessonId?: number;
  studentId?: number;
}): Promise<GetActivitiesResponse> => {
  const params = new URLSearchParams();

  if (studentId !== undefined) params.append('studentId', studentId.toString());

  return axios.get(`/activity/by-lesson/${lessonId}?${params.toString()}`).then((res) => res.data);
};

export const getActivityById = async (id: string | number): Promise<ActivityDetailResponse> => axios.get(`/activity/${id}`).then((res) => res.data.activity ?? res.data);

export const createActivity = async (formData: FormData): Promise<ActivityDetailResponse> => {
  const res = await axios.post('/activity', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return res.data;
};

export interface UpdateActivityPayload {
  title: string;
  description: string;
  lessonIds: number[];
  demoCourseIds: number[];
  points?: number;
  tag?: string;
  html?: string;
}

export const updateActivity = async (
  id: string | number,
  payload: UpdateActivityPayload,
): Promise<ActivityDetailResponse> => {
  const res = await axios.patch(`/activity/${id}`, payload);
  return res.data;
};

export const updateImage = async (imageId: number, file: File): Promise<void> => {
  const formData = new FormData();
  formData.append('file', file);
  await axios.patch(`/file/${imageId}`, formData).then((res) => res.data);
};

export const startActivity = async ({
  id,
  lessonAttemptId,
}: {
  id: number;
  lessonAttemptId: number;
}): Promise<ActivityDetailResponse> => {
  const res = await axios.post(`/activity/start/${id}`, { lessonAttemptId });
  return res.data;
};

export const completeActivity = async (id: string | number): Promise<ActivityDetailResponse> => {
  const res = await axios.post(`/activity/complete/${id}`);
  return res.data;
};

export const retakeActivity = async (id: string | number): Promise<ActivityDetailResponse> => {
  const res = await axios.post(`/activity/retake/${id}`);
  return res.data;
};

export const deleteActivity = async (id: string | number): Promise<{ message: string }> => {
  const res = await axios.delete(`/activity/${id}`);
  return res.data;
};

export const getActivitiesByStudentId = async ({
  studentId,
  status,
  startDate,
  endDate,
  search,
  skip,
  take,
  courseId,
  unitId,
  lessonId,
  takeMin = false,
}: {
  studentId: string | number;
  status?: string;
  startDate?: any;
  endDate?: any;
  search?: string;
  skip?: number;
  take?: number;
  courseId?: number;
  unitId?: number;
  lessonId?: number;
  takeMin?: boolean;
}) => {
  const params = {
    ...(skip !== undefined && { skip }),
    ...(take !== undefined && { take }),
    ...(search && { search }),
    ...(startDate && { startDate }),
    ...(endDate && { endDate }),
    ...(status && { status }),
    ...(courseId && { courseId }),
    ...(unitId && { unitId }),
    ...(lessonId && { lessonId }),
    ...(takeMin === true && { takeMin: true }),
  };

  const res = await axios.get(`/activity/by-student/${studentId}`, { params });
  return res.data;
};

export const getRecentlyCompletedActivities = async ({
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
  const res = await axios.get('/activity/recently-completed', { params });
  return res.data;
};

export const getActivityStats = async ({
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
  const res = await axios.get('/activity/activity-stats', { params });
  return res.data;
};

export const getTeacherActivities = async ({
  teacherId,
  startDate,
  endDate,
  skip,
  take,
}: {
  teacherId: string | number;
  startDate: any;
  endDate: any;
  skip: any;
  take: any;
}) => {
  const params = new URLSearchParams();
  if (skip !== undefined) params.append('skip', skip.toString());
  if (take !== undefined) params.append('take', take.toString());
  if (startDate !== undefined) params.append('startDate', startDate.toString());
  if (endDate !== undefined) params.append('endDate', endDate.toString());

  const res = await axios.get(`/activity/by-teacher/${teacherId}?${params.toString()}`);
  return res.data;
};
