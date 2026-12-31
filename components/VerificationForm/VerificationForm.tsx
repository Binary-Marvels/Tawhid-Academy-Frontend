/* eslint-disable max-len */

import React, { useEffect, useState } from 'react';
import { Spin } from 'antd';
import { useRouter } from 'next/router';
import axios from 'axios';

type VerificationStatus = 'loading' | 'success' | 'error';

function VerificationForm() {
  const router = useRouter();
  const { isReady, query } = router;
  const token = typeof query.token === 'string' ? query.token : undefined;

  const [status, setStatus] = useState<VerificationStatus>('loading');
  const [message, setMessage] = useState('Verifying login...');

  useEffect(() => {
    if (!isReady) return; // wait until router.query is populated

    if (!token) {
      setStatus('error');
      setMessage('Invalid or missing verification token.');
      return;
    }

    const runVerification = async () => {
      try {
        const { data } = await axios.get(
          `${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/email-verification`,
          {
            headers: {
              'auth-token': `${token}`,
            },
          },
        );

        localStorage.setItem('toheeda-academy', JSON.stringify(data));

        setStatus('success');
        setMessage('Email verified successfully. Redirecting...');

        setTimeout(() => {
          if (data?.User?.role === 'LMS_MANAGER') {
            router.push('/teacher-profile');
          } else {
            router.push('/dashboard');
          }
        }, 2000);
      } catch (error) {
        setStatus('error');
        setMessage('Verification failed. The link may have expired.');
      }
    };

    runVerification();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isReady, token]);

  return (
    <div className="flex flex-1 items-center justify-center px-8 sm:px-8 w-full">
      <div className="!rounded-[28px] sm:!rounded-3xl !bg-white !px-6 !py-8 lg:!px-10 lg:!py-10 !shadow-xl w-full max-w-[380px] self-center flex flex-col items-center gap-4">
        {status === 'loading' && (
          <>
            <Spin size="large" />
            <p className="!text-center !text-[15px] !font-medium !text-gray-900">{message}</p>
          </>
        )}

        {status === 'success' && (
          <p className="!text-center !text-[15px] !font-medium !text-[#F1AB16]">{message}</p>
        )}

        {status === 'error' && (
          <p className="!text-center !text-[15px] !font-medium !text-red-500">{message}</p>
        )}
      </div>
    </div>
  );
}

export default VerificationForm;
