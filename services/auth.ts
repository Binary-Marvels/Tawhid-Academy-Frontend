/* eslint-disable implicit-arrow-linebreak */
import { axios } from '../utils/axios';

type UserNameType = {
  username: string;
};

export const Login = async (data: any) =>
  await axios.post('/auth/login', data).then((res: any) => res.data);

export const RegisterBasic = async (data: any) =>
  await axios.post('/auth/signup', data).then((res: any) => res.data);

export const RegisterAdditional = async ({
  data,
  userName,
}: {
  data: any;
  userName: string | undefined;
}): Promise<{ message: string }> => {
  const userNameLowerCase = userName?.toLowerCase();
  const response = await axios.post(`/auth/profile/${userNameLowerCase}`, data);
  return response.data;
};

export const getUsers = async ({
  take,
  userRole,
  debouncedSearchTerm,
  skip,
  isIgnoreArchiveUser,
  teacherId,
}: {
  take: number;
  userRole: string;
  skip: number;
  debouncedSearchTerm: string;
  isIgnoreArchiveUser?: boolean;
  teacherId?: string | null;
}) => {
  const params = {
    filterBy: userRole === 'ALL' ? undefined : userRole,
    search: debouncedSearchTerm,
    take,
    skip,
    ignoreArchivedUsers: isIgnoreArchiveUser,
    ...(teacherId && { teacherId }),
  };

  return axios.get('/user', { params }).then((res) => res.data);
};
export const getCreators = async ({
  take,
  debouncedSearchTerm,
  skip,
  isIgnoreArchiveUser,
}: {
  take: number;
  skip: number;
  debouncedSearchTerm: string;
  isIgnoreArchiveUser?: boolean;
}) => {
  const params = {
    search: debouncedSearchTerm,
    take,
    skip,
    ignoreArchivedUsers: isIgnoreArchiveUser,
  };

  return axios.get('/user/creators', { params }).then((res) => res.data);
};

export const sugestionUserName = async ({ userNameData }: { userNameData: UserNameType }) =>
  // eslint-disable-next-line implicit-arrow-linebreak
  await axios.post('/auth/username-suggestions', userNameData).then((res: any) => res?.data);

export const getTeachers = async ({
  skip,
  take,
  search,
}: {
  skip?: number;
  take?: number;
  search?: string;
}) =>
  axios
    .get('/user/teachers', {
      params: {
        skip,
        take,
        search,
      },
    })
    .then((res) => res.data);
