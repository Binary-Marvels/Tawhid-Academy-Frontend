/* eslint-disable implicit-arrow-linebreak */
import { axios } from '../utils/axios';

export const addDemoCourseAssessment = async (data: any) =>
  await axios.post('/demo-course/assessment', data).then((res: any) => res.data);

export const updateDemoCourseAssessment = async ({
  assessmentId,
  data,
}: {
  assessmentId: number;
  data: any;
}) =>
  await axios.patch(`/demo-course/assessment/${assessmentId}`, data).then((res: any) => res.data);

export const deleteDemoCourseAssessment = async (assessment: number | undefined) =>
  await axios.delete(`/demo-course/assessment/${Number(assessment)}`).then((res: any) => res.data);

export const getDemoCourseAssessmentById = async (assessmentId: number) =>
  axios.get(`/demo-course/assessment/${assessmentId}`).then((res) => res.data);

export const getUnAttemptedAssessmentById = async (assessmentId: number) =>
  axios.get(`/demo-course/get-inprogress-assesment/${assessmentId}`).then((res) => res.data);

export const getDemoCourseAssessments = async ({
  skip,
  take,
  demoCourseId,
}: {
  skip?: number | undefined;
  take?: number | undefined;
  demoCourseId?: number | undefined;
}) => {
  const params = new URLSearchParams({});

  if (skip !== undefined && take !== undefined) {
    params.append('skip', skip.toString());
    params.append('take', take.toString());
  }

  if (demoCourseId !== undefined) {
    params.append('demoCourseId', demoCourseId.toString());
  }

  return axios.get(`/demo-course/assessment?${params.toString()}`).then((res) => res.data);
};

export const getAttemptedAssessmentById = async ({
  assessmentId,
  teacherId,
  studentId,
}: {
  assessmentId?: number | undefined;
  teacherId?: number | undefined;
  studentId?: number | undefined;
}) => {
  const params = new URLSearchParams({});

  if (teacherId !== undefined) {
    params.append('teacherId', teacherId.toString());
  }
  if (studentId !== undefined) {
    params.append('studentId', studentId.toString());
  }

  return axios
    .get(`/demo-course/attempted-assessment/${assessmentId}?${params.toString()}`)
    .then((res) => res.data);
};

export const attemptAssessment = async ({
  answers,
  assessmentId,
  studentId,
  assessmentAttemptId,
}: {
  answers: any;
  assessmentId: number;
  studentId: number;
  assessmentAttemptId: number;
}) => {
  const params = {
    answers,
    assessmentId,
    studentId,
    assessmentAttemptId,
  };
  axios.post(`/demo-course/attempt-assesment`, params).then((res) => res.data);
};
