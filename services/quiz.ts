import { axios } from '../utils/axios';

export const getQuizzes = async ({
  courseId,
  unitId,
  unitIds,
  lessonId,
  search,
  skip,
  take,
  pagination = 'true',
}: {
  courseId?: number | undefined;
  unitId?: number | undefined;
  unitIds?: any;
  lessonId?: number | undefined;
  search?: string;
  pagination?: string;
  skip: number;
  take: number;
}) => {
  const params = new URLSearchParams({
    skip: skip.toString(),
    take: take.toString(),
  });
  if (courseId) {
    params.append('courseId', courseId.toString());
  }
  if (unitId) {
    params.append('unitId', unitId.toString());
  }
  if (unitIds) {
    params.append('unitIds', JSON.stringify(unitIds));
  }
  if (lessonId) {
    params.append('lessonId', lessonId.toString());
  }
  if (search) {
    params.append('search', search);
  }
  if (pagination) {
    params.append('pagination', pagination);
  }
  return axios.get(`/quiz`, { params }).then((res) => res.data);
};

export const getQuizById = async (id: number) => axios.get(`/quiz/${id}`).then((res) => res.data);

export const updateQuiz = async ({ id, data }: { id: any; data: any }) => axios.patch(`/quiz/${id}`, data).then((res) => res.data);

export const deleteQuiz = async (id: number) => axios.delete(`/quiz/${id}`).then((res) => res.data);

export const createQuiz = async ({ data }: { data: any }) => axios.post(`/quiz`, data).then((res) => res.data);

export const addQuestion = async ({ data, id }: { data: any; id: number }) => axios.post(`/quiz/${id}`, data).then((res) => res.data);

export const getQuizQuestion = async ({ id }: { id: number }) => axios.get(`quiz/question/${id}`).then((res) => res.data);

export const deleteQuizQuestion = async ({ id }: { id: number }) => axios.delete(`quiz/question/${id}`).then((res) => res.data);

export const editQuizQuestion = async ({ data, id }: { data: any; id: number }) => axios.patch(`quiz/question/${id}`, data).then((res) => res.data);

export const quizAttempt = async ({ data }: { data: any }) => axios.post(`/quiz-attempt`, data).then((res) => res.data);

export const getQuizByAttemptId = async (id: number) => axios.get(`/quiz/quiz-attempt-by-id/${id}`).then((res) => res.data);

export const quizAttemptAdd = async ({
  quizId,
  studentId,
  selectedAnswerId,
  questionId,
  response,
}: {
  quizId: any;
  studentId: any;
  selectedAnswerId: any;
  questionId: any;
  response: any;
}) => {
  const params = {
    quizId,
    studentId,
    selectedAnswerId,
    questionId,
    response,
  };
  return axios.post(`/quiz-attempt/add`, { params }).then((res) => res.data);
};

export const updateQuizAttempt = async ({ data, id }: { data: any; id: number }) => axios.patch(`/quiz-attempt/question/${id}`, data).then((res) => res.data);

export const lessonQuizSequence = async (data: any) => await axios.post('/sequence/quiz-lesson', data).then((res: any) => res?.data);

export const lessonUnitSequence = async (data: any) => await axios.post('/sequence/quiz-unit', data).then((res: any) => res?.data);

export const getQuizHeader = async ({
  lessonId,
  studentId,
  teacherId,
  startDate,
  endDate,
  status,
}: {
  lessonId?: number | null;
  studentId?: number | null;
  teacherId?: number | null;
  startDate?: string | null;
  endDate?: string | null;
  status?: string | null;
}) => {
  // 🧩 Build query params dynamically
  const params = new URLSearchParams();

  if (lessonId) params.append('lessonId', String(lessonId));
  if (teacherId) params.append('teacherId', String(teacherId));
  if (studentId) params.append('studentId', String(studentId));
  if (startDate) params.append('startDate', String(startDate));
  if (endDate) params.append('endDate', String(endDate));
  if (status) params.append('status', String(status));

  // 🚀 API call
  const res = await axios.get(`/quiz/get/stats?${params.toString()}`);
  return res.data;
};

export const getCheckQuizRequests = async ({
  skip,
  take,
  search,
  lessonId,
  studentId,
  teacherId,
  startDate,
  endDate,
}: {
  skip: number;
  take: number;
  search?: number;
  lessonId?: number | null;
  studentId?: number | null;
  teacherId?: number | null;
  startDate?: string | null;
  endDate?: string | null;
}) => {
  // 🧩 Build query params dynamically
  const params = new URLSearchParams();

  params.append('skip', String(skip));
  params.append('take', String(take));

  if (search) params.append('search', String(search));
  if (lessonId) params.append('lessonId', String(lessonId));
  if (teacherId) params.append('teacherId', String(teacherId));
  if (studentId) params.append('studentId', String(studentId));
  if (startDate) params.append('startDate', String(startDate));
  if (endDate) params.append('endDate', String(endDate));

  // 🚀 API call
  const res = await axios.get(`/quiz/get/check-requests?${params.toString()}`);
  return res.data;
};

export const getAlreadyCheckQuizRequests = async ({
  skip,
  take,
  search,
  lessonId,
  studentId,
  teacherId,
  startDate,
  endDate,
}: {
  skip: number;
  take: number;
  search?: string;
  lessonId?: number | null;
  studentId?: number | null;
  teacherId?: number | null;
  startDate?: string | null;
  endDate?: string | null;
}) => {
  // 🧩 Build query params dynamically
  const params = new URLSearchParams();

  params.append('skip', String(skip));
  params.append('take', String(take));

  if (search) params.append('search', String(search));
  if (lessonId) params.append('lessonId', String(lessonId));
  if (studentId) params.append('studentId', String(studentId));
  if (teacherId) params.append('teacherId', String(teacherId));
  if (startDate) params.append('startDate', String(startDate));
  if (endDate) params.append('endDate', String(endDate));

  // 🚀 API request
  const res = await axios.get(`/quiz/get/already-checked-requests?${params.toString()}`);
  return res.data;
};

export const getAllAttemptedQuizzes = async ({
  skip,
  take,
  search,
  lessonId,
  studentId,
  teacherId,
  startDate,
  endDate,
}: {
  skip: number;
  take: number;
  search?: string;
  lessonId?: number | null;
  studentId?: number | null;
  teacherId?: number | null;
  startDate?: string | null;
  endDate?: string | null;
}) => {
  // 🧩 Build query params dynamically
  const params = new URLSearchParams();

  params.append('skip', String(skip));
  params.append('take', String(take));

  if (search) params.append('search', String(search));
  if (lessonId) params.append('lessonId', String(lessonId));
  if (studentId) params.append('studentId', String(studentId));
  if (teacherId) params.append('teacherId', String(teacherId));
  if (startDate) params.append('startDate', String(startDate));
  if (endDate) params.append('endDate', String(endDate));

  // 🚀 API request
  const res = await axios.get(`/quiz/get/all-attempted-quizzes?${params.toString()}`);
  return res.data;
};

export const getQuizStudents = async ({
  quizId,
  skip,
  take,
  search,
}: {
  quizId?: any;
  skip?: any;
  take?: any;
  search?: any;
}) => {
  const params = { skip, take, search };
  return await axios
    .get(`/quiz/quiz-attemp?quizId=${quizId}`, { params })
    .then((res: any) => res?.data);
};

export const attempQuizGet = async ({ id }: { id: number }) => await axios.get(`/quiz-attempt/${id}`).then((res: any) => res?.data);

export const attempQuizCheck = async ({ id, quizMarks }: { id: number; quizMarks: any }) => await axios.patch(`/quiz-attempt/${id}`, quizMarks).then((res: any) => res?.data);
