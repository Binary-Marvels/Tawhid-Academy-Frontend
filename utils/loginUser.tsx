export type UserRoleType =
  | 'ADMIN'
  | 'HR'
  | 'AGENT'
  | 'TEACHER'
  | 'STUDENT'
  | 'LMS_MANAGER'
  | 'SCHEDULER'
  | 'MAIN_SCHEDULER';

export const getLoginUser = () => {
  if (typeof window === 'undefined') {
    return { loginUserData: null, loginUserRole: undefined };
  }

  try {
    const rawData = localStorage.getItem('toheeda-academy');
    const parsedDataUser = rawData ? JSON.parse(rawData) : null;

    const loginUserData = parsedDataUser?.User;
    const loginUserRole: UserRoleType | undefined = loginUserData?.role;

    return { loginUserData, loginUserRole };
  } catch (error) {
    return { loginUserData: null, loginUserRole: undefined };
  }
};
