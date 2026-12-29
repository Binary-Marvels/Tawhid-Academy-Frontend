import { axios } from '../utils/axios';

export const addSubject = async (data: any) => await axios.post('/subject', data).then((res: any) => res.data);
export const updateSubject = async ({
  title,
  description,
  type,
  subjectId,
}: {
  title: string;
  description: string;
  type: string;
  subjectId: string | undefined;
}) => await axios
    .patch(`/subject/${subjectId}`, { title, description, type })
    .then((res: any) => res.data);
export const getSubjects = async ({
  type,
  skip,
  take,
  search,
}: {
  type?: string;
  skip: number;
  take: number;
  search?: string;
}) => await axios
    .get(
      `/subject?type=${type || ''}&skip=${skip}&take=${take}&search=${search || ''}`,
    )
    .then((res: any) => res.data);
export const getSubjectById = async ({
  id,
  skip,
  take,
}: {
  id: number;
  skip?: number;
  take?: number;
}) => {
  const params = new URLSearchParams();
  if (skip !== undefined) params.append('skip', skip.toString());
  if (take !== undefined) params.append('take', take.toString());

  return axios
    .get(`/subject/${id}${params.toString() ? `?${params.toString()}` : ''}`)
    .then((res) => res.data);
};

export const deleteSubject = async (subjectId: string | undefined) => await axios.delete(`/subject/${Number(subjectId)}`).then((res: any) => res.data);
