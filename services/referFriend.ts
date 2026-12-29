/* eslint-disable implicit-arrow-linebreak */
import { axios } from '../utils/axios';

export interface ReferredStudent {
  StudentName: string;
  age: number;
}

export interface CreateReferralPayload {
  referrerId: number;
  RefralGuardianName: string;
  RefralGuardianNumber: string;
  RefralGuardianEmail?: string;
  RefralStudentsNumber: number;
  comment?: string;
  ReferredStudents: ReferredStudent[];
}

export interface Referral {
  id: number;
  referrerId: number;
  RefralGuardianName: string;
  RefralGuardianNumber: string;
  RefralGuardianEmail?: string;
  RefralStudentsNumber: number;
  comment?: string;
  ReferredStudents: ReferredStudent[];
  createdAt?: string;
}

export const createReferral = async (data: CreateReferralPayload) =>
  axios.post('/refer-friend', data).then((res: any) => res.data);

export const getReferrals = async ({
  skip = 0,
  take = 10,
  viewed,
  searchParent,
  searchStudent,
  studentId,
  startDate,
  endDate,
}: {
  skip?: number;
  take?: number;
  viewed?: boolean;
  searchParent?: string;
  searchStudent?: string;
  studentId?: number;
  startDate?: string;
  endDate?: string;
}): Promise<{ referrals: Referral[]; count: number }> =>
  axios
    .get('/refer-friend', {
      params: {
        skip,
        take,
        searchParent,
        searchStudent,
        ...(studentId ? { studentId } : {}),
        ...(viewed !== undefined ? { viewed } : {}),
        ...(startDate ? { startDate } : {}),
        ...(endDate ? { endDate } : {}),
      },
    })
    .then((res: any) => ({
      referrals: res.data?.refers ?? res.data?.referrals ?? res.data?.data ?? [],
      count: res.data?.count ?? 0,
    }));

export const getReferredStudents = async ({
  skip = 0,
  take = 10,
  search,
}: {
  skip?: number;
  take?: number;
  search?: string;
}) =>
  axios
    .get('/refer-friend/refered-students', {
      params: {
        skip,
        take,
        ...(search ? { search } : {}),
      },
    })
    .then((res: any) => res.data);

export const getReferralById = async (referId: number): Promise<Referral> =>
  axios
    .get(`/refer-friend/${referId}`)
    .then((res: any) => res.data?.refer ?? res.data?.data ?? res.data);

export interface ReferedStudentDetail {
  id: number;
  StudentName: string;
  age: number;
  refralId: number;
  studentId: number | null;
  status: string;
  Refral: {
    id: number;
    RefralGuardianName: string;
    RefralGuardianEmail?: string;
    RefralGuardianNumber: string;
  };
}

export const getReferredStudentById = async (
  referedStudentId: number,
): Promise<ReferedStudentDetail> =>
  axios
    .get(`/refer-friend/refered-students/${referedStudentId}`)
    .then((res: any) => res.data?.referedStudent);

export const markReferralsViewed = async () =>
  axios.patch('/refer-friend/viewed').then((res: any) => res.data);

export const rejectReferredStudent = async (id:number) =>
  axios.patch(`/refer-friend/refered-students/reject/${id}`).then((res: any) => res.data);

export const convertReferredStudent = async (id:number) =>
  axios.patch(`/refer-friend/refered-students/convert/${id}`).then((res: any) => res.data);

export default getReferrals;
