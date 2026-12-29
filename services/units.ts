import { axios } from '../utils/axios';

export const addUnit = async (data: any) => await axios.post('/unit', data).then((res: any) => res.data);

export const deleteUnit = async (id: number) => axios.delete(`/unit/${id}`).then((res) => res.data);

export const updateUnit = async ({
  unitId,
  title,
  courseIds,
  description,
  difficulty,
}: {
  unitId: number;
  title: string;
  courseIds: string;
  description: string;
  difficulty: string;
}) => await axios
    .patch(`/unit/${unitId}`, {
      title,
      courseIds,
      description,
      difficulty,
    })
    .then((res: any) => res.data);

export const updateUnitDocs = async ({ unitId, data }: { unitId: string | undefined; data: any }) => await axios.post(`/unit/doc/${unitId}`, data).then((res: any) => res.data);

export const deleteFile = async ({ fileId }: { fileId: number }) => await axios.delete(`/file/${fileId}`).then((res: any) => res.data);

export const getUnits = async ({
  skip,
  take,
  unit,
  search,
  courseId,
  pagination = 'true',
}: {
  skip?: number;
  take?: number;
  unit?: string;
  search?: string;
  courseId?: string;
  pagination?: string;
}) => axios
    .get('/unit', {
      params: {
        skip,
        take,
        unit,
        courseId,
        search,
        pagination,
      },
    })
    .then((res) => res.data);

export const getUnit = async ({ id, take, skip }: { id: number; take?: number; skip?: number }) => axios.get(`/unit/${id}`, { params: { take, skip } }).then((res) => res.data);

export const unitSequence = async (data: any) => await axios.post('/sequence/unit', data).then((res: any) => res?.data);

export const getUnitEnrolledStudents = async ({
  skip,
  take,
  unitId,
  search,
}: {
  unitId: number;
  skip: number;
  take: number;
  search?: string | undefined;
}) => {
  const params = { skip, take, search };
  return await axios
    .get(`/unit/enroll-student?unitId=${unitId}`, { params })
    .then((res: any) => res.data);
};
