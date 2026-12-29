/* eslint-disable implicit-arrow-linebreak */
import { axios } from '../utils/axios';

export const addDemoCourse = async (data: any) =>
  await axios.post('/demo-course', data).then((res: any) => res.data);

export const fetchSubmittedAssessments = async ({
  studentId,
  teacherId,
  agentId,
  courseId,
  startDate,
  endDate,
  skip = 0,
  take = 10,
}: {
  studentId?: number;
  teacherId?: number;
  agentId?: number;
  courseId?: number;
  startDate?: string;
  endDate?: string;
  skip?: number;
  take?: number;
}) => {
  const params: any = { skip, take };
  if (studentId) params.studentId = studentId;
  if (teacherId) params.teacherId = teacherId;
  if (agentId) params.demoCreaterId = agentId;
  if (courseId) params.courseId = courseId;
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;

  const { data } = await axios.get('/demo-course/get-submited-assesment', { params });
  return data;
};

export const getInprogressAssessments = async ({
  studentId,
  teacherId,
  agentId,
  courseId,
  startDate,
  endDate,
  slotStatus,
  skip = 0,
  take = 10,
}: {
  studentId?: number;
  teacherId?: number;
  agentId?: number;
  courseId?: number;
  startDate?: string;
  endDate?: string;
  slotStatus?: string;
  skip?: number;
  take?: number;
}) => {
  const params: any = { skip, take };
  if (studentId) params.studentId = studentId;
  if (teacherId) params.teacherId = teacherId;
  if (agentId) params.demoCreaterId = agentId;
  if (courseId) params.courseId = courseId;
  if (slotStatus) params.slotStatus = slotStatus;
  if (startDate) params.startDate = startDate;
  if (endDate) params.endDate = endDate;

  const { data } = await axios.get('/demo-course/get-inprogress-assesment', { params });
  return data;
};

export const updateDemoCourse = async (data: any) =>
  await axios.patch(`/demo-course/${data?.id}`, data?.data).then((res: any) => res.data);

export const deleteDemoCourse = async (courseid: string | undefined) =>
  await axios.delete(`/demo-course/${Number(courseid)}`).then((res: any) => res.data);

export const getDemoCourseById = async ({ courseId }: { courseId: number }) =>
  axios.get(`/demo-course/${courseId}`).then((res) => res.data);

export const getDemoCourses = async ({
  skip,
  take,
  search,
  courseId,
}: {
  skip?: number | undefined;
  take?: number | undefined;
  search?: string | undefined;
  courseId?: number | undefined;
}) => {
  const params = new URLSearchParams({});

  if (skip !== undefined && take !== undefined) {
    params.append('skip', skip.toString());
    params.append('take', take.toString());
  }

  if (courseId !== undefined) {
    params.append('courseId', courseId.toString());
  }
  if (search) {
    params.append('search', search);
  }

  return axios.get(`/demo-course?${params.toString()}`).then((res) => res.data);
};

export const updateDemoCourseDocs = async ({
  courseId,
  data,
}: {
  courseId: string | undefined;
  data: any;
}) => await axios.post(`/demo-course/doc/${courseId}`, data).then((res: any) => res.data);
