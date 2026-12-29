/* eslint-disable max-len */
import {
  Image, Input, Spin, Button,
  message,
} from 'antd';
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import { useMutation } from 'react-query';
import { unsubscribeEmail } from '../../services/unsubscribe';

function UnsubscribePage() {
  const router = useRouter();
  const { email: userEmail, global } = router.query;

  const [email, setEmail] = useState<string | null>(null);
  const [isEmailSet, setIsEmailSet] = useState(false);

  const { mutate, isLoading } = useMutation((unsubEmail: string) => unsubscribeEmail({ unsubEmail }), {
    onSuccess: () => {
      setIsEmailSet(true);
    },
    onError: (err: any) => {
      message.error(err.response.data.message || 'An error occurred during unsubscription'); // Show error message
    },
  });

  useEffect(() => {
    if (!router.isReady) return;

    if (global === 'true') {
      setEmail(null);
    } else if (userEmail && typeof userEmail === 'string') {
      setEmail(userEmail);
    } else { router.push('/'); }
  }, [userEmail, global, router, router.isReady]);

  const unSubscribe = () => {
    if (email) {
      mutate(email);
    }
  };

  // Dynamic text display logic
  let headingText = '';
  let subText = '';

  if (isEmailSet) {
    headingText = 'You have successfully unsubscribed.';
    subText = 'We’ll miss you!';
  } else if (email) {
    headingText = 'We’re sorry to see you go.';
    subText = 'Click the button below to confirm your unsubscription.';
  } else {
    headingText = 'Why are you here?';
  }

  return (
    <Spin spinning={isLoading}>
      <div className="flex items-center justify-center min-h-screen bg-[#F2F2F2]">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md w-full text-center">
          <h1 className="text-2xl font-semibold text-gray-800 mb-4">
            {headingText}
            <span className="text-3xl">😢</span>
          </h1>
          <div className="text-gray-600 mb-6">
            <p>Your email address:</p>
            <Input
              value={email || ''}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              disabled={isEmailSet}
              className="font-bold text-gray-800 text-lg my-2"
            />
            {!isEmailSet && (
              <>
                <p className="mt-2">{subText}</p>
                <Button
                  type="primary"
                  onClick={unSubscribe}
                  disabled={!email}
                  className="mt-4"
                >
                  Unsubscribe
                </Button>
              </>
            )}
            {isEmailSet && <p className="mt-2">{subText}</p>}
          </div>
          <div className="text-sm text-gray-500 mt-4">
            <p>
              Powered by
              <span className="pl-2">
                <Image
                  preview={false}
                  src="/assets/images/footerLogo.png"
                  alt="Footer Image"
                  style={{ width: '80px' }}
                />
              </span>
            </p>
          </div>
        </div>
      </div>
    </Spin>
  );
}

export default UnsubscribePage;
