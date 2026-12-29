/* eslint-disable implicit-arrow-linebreak */
import { axios } from '../utils/axios';

/** RATING: scored with stars; TEXT: written feedback, no score. */
export type EvaluationQuestionType = 'RATING' | 'TEXT';

export interface EvaluationQuestion {
  id: number;
  title: string;
  description: string | null;
  type: EvaluationQuestionType;
  // number of stars (0 for TEXT questions)
  maxScore: number;
  sequence: number;
}

export interface EvaluationSection {
  id: number;
  title: string;
  sequence: number;
  Questions: EvaluationQuestion[];
}

export interface EvaluationQuestions {
  sections: EvaluationSection[];
  maxTotal: number;
  scale: { value: number; label: string }[];
  backlogMonths: number;
  maxQuestionScore: number;
}

/**
 * One question of an evaluation, as the question was when it was evaluated.
 * No type (older evaluations) means RATING; TEXT answers have no score and
 * carry the written feedback in `text`.
 */
export interface EvaluationAnswer {
  questionId: number;
  sectionId: number;
  sectionTitle: string;
  title: string;
  description: string | null;
  type?: EvaluationQuestionType;
  maxScore: number;
  score: number;
  text?: string | null;
}

/** A course or the Mushaf an evaluation is for, named as it was when evaluated. */
export interface EvaluationCourse {
  type: 'COURSE' | 'MUSHAF';
  id: number;
  title: string;
}

export interface EvaluationClassOptions {
  subjects: { id: number; title: string }[];
  defaultSubjectId: number | null;
  // assigned: the teacher teaches this course
  courses: { id: number; title: string; subjectId: number; assigned: boolean }[];
  mushafs: { id: number; title: string }[];
}

interface PersonName {
  firstName?: string;
  lastName?: string;
}

export interface EvaluationUser {
  id: number;
  username: string;
  role: string;
  Teacher?: PersonName | null;
  Admin?: PersonName | null;
  LmsManager?: PersonName | null;
  Hr?: PersonName | null;
}

export interface TeacherEvaluation {
  id: number;
  month: string;
  levelClass: string | null;
  subjectId: number | null;
  courses: EvaluationCourse[] | null;
  answers: EvaluationAnswer[];
  totalScore: number;
  maxTotal: number;
  keyStrength: string | null;
  areaForImprovement: string | null;
  createdAt: string;
  updatedAt: string;
  teacherUserId: number;
  createdById: number;
  Teacher: EvaluationUser;
  CreatedBy: EvaluationUser;
}

export interface EvaluationPayload {
  teacherUserId?: number;
  month: string; // YYYY-MM
  subjectId: number;
  courseIds: number[];
  mushafIds: number[];
  // { [questionId]: score } for rated questions
  scores: Record<number, number>;
  // { [questionId]: written feedback } for text questions
  texts: Record<number, string | null>;
  keyStrength?: string | null;
  areaForImprovement?: string | null;
}

/* ---------- evaluations ---------- */

export const getTeacherEvaluations = async ({
  skip = 0,
  take = 10,
  teacherUserId,
  month,
}: {
  skip?: number;
  take?: number;
  teacherUserId?: number | null;
  month?: string | null;
}) =>
  axios
    .get('/teacher-evaluation', {
      params: {
        skip,
        take,
        ...(teacherUserId ? { teacherUserId } : {}),
        ...(month ? { month } : {}),
      },
    })
    .then((res) => res.data);

export const getTeacherEvaluation = async (id: number | string) =>
  axios.get(`/teacher-evaluation/${id}`).then((res) => res.data);

export const createTeacherEvaluation = async (payload: EvaluationPayload) =>
  axios.post('/teacher-evaluation', payload).then((res) => res.data);

export const updateTeacherEvaluation = async (id: number, payload: EvaluationPayload) =>
  axios.patch(`/teacher-evaluation/${id}`, payload).then((res) => res.data);

export const getEvaluationClassOptions = async (
  teacherUserId?: number | null,
): Promise<EvaluationClassOptions> => axios
  .get('/teacher-evaluation/class-options', {
    params: teacherUserId ? { teacherUserId } : {},
  })
  .then((res) => res.data);

/* ---------- dashboard graphs ---------- */

export interface MonthlyAssessmentData {
  types: string[];
  // values: % of the month's maximum score per band (they add up to `percent`)
  months: {
    month: string;
    label: string;
    values: number[];
    score: number;
    maxScore: number;
    percent: number;
  }[];
}

export interface AssessmentCourseScore {
  id: number;
  title: string;
  score: number;
  maxScore: number;
  percent: number;
}

export interface AssessmentAnalyticsData {
  month: string;
  courses: AssessmentCourseScore[];
}

export const getMonthlyAssessment = async ({
  teacherUserId,
}: {
  teacherUserId: number;
}): Promise<MonthlyAssessmentData> =>
  axios
    .get('/teacher-evaluation/monthly-assessment', { params: { teacherUserId } })
    .then((res) => res.data);

export const getAssessmentAnalytics = async ({
  teacherUserId,
  month,
}: {
  teacherUserId: number;
  month: string;
}): Promise<AssessmentAnalyticsData> =>
  axios
    .get('/teacher-evaluation/assessment-analytics', { params: { teacherUserId, month } })
    .then((res) => res.data);

/* ---------- questions ---------- */

export const getEvaluationQuestions = async (): Promise<EvaluationQuestions> =>
  axios.get('/teacher-evaluation/questions').then((res) => res.data);

export const createEvaluationSection = async (data: { title: string; sequence?: number }) =>
  axios.post('/teacher-evaluation/sections', data).then((res) => res.data);

export const updateEvaluationSection = async (
  id: number,
  data: { title?: string; sequence?: number },
) => axios.patch(`/teacher-evaluation/sections/${id}`, data).then((res) => res.data);

export const deleteEvaluationSection = async (id: number) =>
  axios.delete(`/teacher-evaluation/sections/${id}`).then((res) => res.data);

export interface EvaluationQuestionInput {
  sectionId?: number;
  title?: string;
  description?: string | null;
  type?: EvaluationQuestionType;
  maxScore?: number;
  sequence?: number;
}

export const createEvaluationQuestion = async (data: EvaluationQuestionInput) =>
  axios.post('/teacher-evaluation/questions', data).then((res) => res.data);

export const updateEvaluationQuestion = async (id: number, data: EvaluationQuestionInput) =>
  axios.patch(`/teacher-evaluation/questions/${id}`, data).then((res) => res.data);

export const deleteEvaluationQuestion = async (id: number) =>
  axios.delete(`/teacher-evaluation/questions/${id}`).then((res) => res.data);
