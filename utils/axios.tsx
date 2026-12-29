import Axios from 'axios';

// ✅ make baseurl dynamic (function instead of static values)
export const baseurl = () => {
  try {
    const authData: any = localStorage.getItem('toheeda-academy');
    const parsedData: any = JSON.parse(authData);

    if (parsedData?.User?.role === 'STUDENT') {
      return process.env.NEXT_PUBLIC_STUDENT_BACKEND_URL;
    }

    return process.env.NEXT_PUBLIC_BACKEND_URL;
  } catch (err) {
    return process.env.NEXT_PUBLIC_BACKEND_URL;
  }
};

const Token = async () => {
  try {
    const authData: any = localStorage.getItem('toheeda-academy');
    const parsedData: any = JSON.parse(authData);
    return parsedData.token;
  } catch (err) {
    return null;
  }
};

export const axios = Axios.create(); // ❌ remove static baseURL

axios.interceptors.request.use(async (config: any) => {
  config.baseURL = baseurl(); // ✅ dynamic baseURL here

  config.headers = {
    'auth-token': await Token(),
  };

  return config;
});

axios.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error?.response?.status === 401) {
      localStorage.removeItem('toheeda-academy');

      if (error?.response?.data?.message !== 'Invalid credentials!') {
        window.location.replace('/login');
      }
    }
    throw error;
  },
);
