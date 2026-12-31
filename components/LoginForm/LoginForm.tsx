import React, { useEffect } from 'react';
import {
 Button, Form, Input, message,
} from 'antd';
import { useMutation } from 'react-query';
import { useRouter } from 'next/router';
import { LockOutlined, UserOutlined } from '@ant-design/icons';
import encryptPassword from '../../utils/password.utils';
import { useStore } from '../../store/store';
import { Login } from '../../services/auth';
import { userTimezone } from '../../utils/timezone.utils';

function LoginForm() {
  const router = useRouter();
  const setSelectedTimezone = useStore((state: any) => state.setSelectedTimezone);
  const setUserRole = useStore((state: any) => state.setUserRole);
  const { mutate, isLoading } = useMutation((data: any) => Login(data), {
    // res?.User?.username !== 'demo-admin' && process.env.NEXT_PUBLIC_ENV === 'Development'
    onSuccess: (res: any) => {
      // const user = res?.User;

      // const isDemoAdmin = user?.role === 'ADMIN'
      //   && user?.username === 'demo-admin'
      //   && process.env.NEXT_PUBLIC_ENV === 'Development';

      // const canLogin = user?.role === 'STUDENT' || user?.role === 'TEACHER' || isDemoAdmin;
      // if (!canLogin) {
      //   message.info({
      //     content: res?.message,
      //     style: {
      //       marginTop: '55px',
      //     },
      //   });
  // } else

// if (res.User.profileStatus === true) {
        localStorage.setItem('toheeda-academy', JSON.stringify(res));
        setSelectedTimezone(userTimezone(res?.User));
        setUserRole(res?.User?.role);
        if (res?.User?.role === 'LMS_MANAGER') {
          router.push('/teacher-profile');
        } else {
          router.push('/dashboard');
        }
// }
// else {
//         message.error({
//           content: 'Your profile is not completed, Please contact admin!',
//           style: {
//             width: 600,
//             margin: 'auto',
//             textAlign: 'center',
//             marginTop: '55px',
//           },
//         });
//       }
    },
    onError: (err: any) => {
      message.error({
        content: err?.response?.data.message,
      });
    },
  });

  const onFinish = (values: any) => {
    const password = encryptPassword({
      password: values?.password,
      secretKey: process.env.NEXT_PUBLIC_PASSWORD_SECRET_KEY,
    });
    if (!password) {
      message.error({
        content: 'Secret Key not found on frontend!',
        style: {
          marginTop: '55px',
        },
      });
    } else {
      mutate({
        username: values?.username,
        password,
      });
    }
  };

  useEffect(() => {
    const isAuth = localStorage.getItem('toheeda-academy');
    if (isAuth) {
      router.push('/dashboard');
    }
    return () => {};
  }, [router]);

  return (
    <div className="flex flex-1 items-center justify-center px-8 sm:px-8 w-full">
      <div className="!rounded-[28px] sm:!rounded-3xl !bg-white !px-6 !py-8 lg:!px-10 lg:!py-10 !shadow-xl w-full max-w-[420px] self-center">
        <h1 className="FormHeading !text-center !text-[39px] !font-bold !text-gray-900 !mb-1">
          Welcome Back!
        </h1>
        <p className="!text-center Form-SubHeading !text-[18px] !font-normal !text-gray-500 !mb-6">
          Login to continue your learning journey
        </p>

        <Form
          layout="vertical"
          onFinish={onFinish}
          disabled={isLoading}
          className="flex flex-col gap-6"
        >
          <Form.Item
            name="username"
            rules={[{ required: true, message: 'Please enter your username' }]}
          >
            <Input
              size="large"
              prefix={<UserOutlined className="!text-gray-400 !mr-1" />}
              placeholder="Enter your username"
              className="!rounded-xl !py-3"
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: 'Please enter your password' }]}
          >
            <Input.Password
              size="large"
              prefix={<LockOutlined className="!text-gray-400 !mr-1" />}
              placeholder="Enter your password"
              className="!rounded-xl !py-3"
            />
          </Form.Item>

          <Form.Item>
            <Button
              htmlType="submit"
              block
              size="large"
              className="!h-12 !rounded-full !border-0 !text-white !font-semibold !text-[16px]"
              style={{
                background: 'linear-gradient(90deg, #F1AB16 0%, #F1AB16 100%)',
              }}
            >
              Login
            </Button>
          </Form.Item>
        </Form>
      </div>
    </div>
  );
}

export default LoginForm;
