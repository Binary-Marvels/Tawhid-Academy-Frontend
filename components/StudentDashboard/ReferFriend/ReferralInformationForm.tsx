/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import {
 Button, Form, Input, message,
} from 'antd';
import { useMutation, useQueryClient } from 'react-query';
import { UserOutlined, UserAddOutlined, MailOutlined } from '@ant-design/icons';
import StudentDetailSection from './StudentDetailSection';
import PhoneNumberInput from './PhoneNumberInput';
import { createReferral } from '../../../services/referFriend';
import { getLoginUser } from '../../../utils/loginUser';
import { decryptReferData } from '../../../utils/referFriendData';

const labelStyle: React.CSSProperties = {
  fontFamily: 'Roboto, sans-serif',
  fontWeight: 400,
  fontSize: 15,
  lineHeight: '18px',
  color: '#000000',
};

function ReferralInformationForm() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [form] = Form.useForm();
  const [countryCode, setCountryCode] = useState<string>('gb');
  const { loginUserData } = getLoginUser();
  const isLoggedIn = !!loginUserData;
  const encryptedData = router.query.data as string | undefined;

  const [referralData, setReferralData] = useState<{
    userId: string;
    referrerName: string;
  } | null>(null);

  useEffect(() => {
    if (!router.isReady || !encryptedData) {
      return;
    }

    const decryptReferralData = async () => {
      try {
        const { userId, referrerName } = decryptReferData(encryptedData);

        setReferralData({
          userId,
          referrerName,
        });

        form.setFieldsValue({
          referrerName,
        });
      } catch (error) {
        message.error('Invalid or expired referral link');
      }
    };

    decryptReferralData();
  }, [router.isReady, encryptedData]);

  useEffect(() => {
    if (referralData?.referrerName) {
      form.setFieldsValue({ referrerName: referralData.referrerName });
    }
  }, [referralData?.referrerName]);

  const { mutate, isLoading } = useMutation(createReferral, {
    onSuccess: () => {
      message.success('Referral submitted successfully');
      form.resetFields(['guardianName', 'phone', 'email', 'students', 'comment']);
      queryClient.invalidateQueries({ queryKey: ['get-referrals'] });
    },
    onError: (err: { response: { data: { message: string } } }) => {
      message.error(err?.response?.data?.message || 'Failed to submit referral');
    },
  });

  const onFinish = (values: any) => {
    mutate({
      referrerId: Number(referralData?.userId),
      RefralGuardianName: values.guardianName,
      RefralGuardianNumber: values.phone,
      RefralGuardianEmail: values.email,
      RefralStudentsNumber: values.students?.length || 0,
      comment: values.comment,
      ReferredStudents: values.students,
    });
  };

  return (
    <div
      className="w-full lgDesktopMin:flex-1 bg-white rounded-[10px] p-[20px]"
      style={{ border: '1px solid rgba(142, 142, 147, 0.2)', boxSizing: 'border-box' }}
    >
      <h2 className="text-[16px] font-medium text-black mb-[20px]">Referral Information</h2>

      <Form
        form={form}
        layout="vertical"
        onFinish={onFinish}
        disabled={isLoading}
        initialValues={{ referrerName: referralData?.referrerName, students: [{}] }}
      >
        <div className="flex flex-col gap-[15px]">
          <div className="flex flex-col tabletminSm:flex-row gap-[15px]">
            <div className="flex-1">
              <Form.Item
                name="referrerName"
                label={<span style={labelStyle}>Referrer Name</span>}
                className="mb-0"
              >
                <Input
                  readOnly
                  prefix={<UserOutlined style={{ color: 'rgba(0,0,0,0.5)' }} />}
                  style={{
                    height: 45,
                    borderRadius: 5,
                    border: '1px solid rgba(142, 142, 147, 0.2)',
                    background: 'rgba(217, 217, 217, 0.15)',
                    cursor: 'default',
                  }}
                />
              </Form.Item>
            </div>

            <div className="flex-1">
              <Form.Item
                name="guardianName"
                label={<span style={labelStyle}>Guardian Name (Client referring to)</span>}
                className="mb-0"
                rules={[{ required: true, message: 'Enter Lead Name' }]}
              >
                <Input
                  placeholder="Enter Lead Name"
                  prefix={<UserAddOutlined style={{ color: 'rgba(0,0,0,0.5)' }} />}
                  style={{
                    height: 45,
                    borderRadius: 5,
                    border: '1px solid rgba(142, 142, 147, 0.2)',
                  }}
                />
              </Form.Item>
            </div>
          </div>

          <div className="flex flex-col tabletminSm:flex-row gap-[15px]">
            <div className="flex-1">
              <Form.Item
                name="phone"
                label={<span style={labelStyle}>Phone Number</span>}
                className="mb-0"
                rules={[{ required: true, message: 'Phone number is required' }]}
              >
                <PhoneNumberInput countryCode={countryCode} onCountryCodeChange={setCountryCode} />
              </Form.Item>
            </div>

            <div className="flex-1">
              <Form.Item
                name="email"
                label={<span style={labelStyle}>Email</span>}
                className="mb-0"
                rules={[{ type: 'email', message: 'Enter a valid email address' }]}
              >
                <Input
                  placeholder="Enter email address"
                  prefix={<MailOutlined style={{ color: 'rgba(0,0,0,0.5)' }} />}
                  style={{
                    height: 45,
                    borderRadius: 5,
                    border: '1px solid rgba(142, 142, 147, 0.2)',
                  }}
                />
              </Form.Item>
            </div>
          </div>
        </div>

        <StudentDetailSection />

        {/* Comment */}
        <div className="mt-[20px]">
          <Form.Item
            name="comment"
            label={<span style={labelStyle}>Comment (Optional)</span>}
            className="mb-0"
          >
            <Input.TextArea
              rows={4}
              placeholder="Write a Comment (Optional)"
              style={{ borderRadius: 5, border: '1px solid rgba(142, 142, 147, 0.2)' }}
            />
          </Form.Item>
        </div>

        {/* Footer buttons */}
        <div
          className={`flex flex-col-reverse gap-[10px] tabletminSm:flex-row ${
            isLoggedIn ? 'tabletminSm:justify-between' : 'tabletminSm:justify-end'
          } tabletminSm:items-center mt-[20px]`}
        >
          {isLoggedIn && (
            <Button
              className="w-full tabletminSm:w-auto"
              onClick={() => router.back()}
              style={{ height: 40, borderRadius: 5, border: '1px solid #D1D1D6' }}
            >
              Cancel
            </Button>
          )}
          <div className="flex flex-col-reverse tabletminSm:flex-row tabletminSm:items-center gap-[10px] w-full tabletminSm:w-auto">
            {isLoggedIn && (
              <Button
                className="w-full tabletminSm:w-auto"
                onClick={() => router.push('/dashboard')}
                style={{ height: 40, borderRadius: 5, border: '1px solid #D1D1D6' }}
              >
                Back to Dashboard
              </Button>
            )}

            <Button
              type="primary"
              htmlType="submit"
              loading={isLoading}
              className="w-full tabletminSm:w-auto"
              style={{
                height: 40,
                borderRadius: 5,
                background: '#F1AB16',
                borderColor: '#F1AB16',
              }}
            >
              Submit Referral
            </Button>
          </div>
        </div>
      </Form>
    </div>
  );
}

export default ReferralInformationForm;
