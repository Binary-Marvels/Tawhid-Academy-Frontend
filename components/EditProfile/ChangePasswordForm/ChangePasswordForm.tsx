import { useRouter } from 'next/router';
import {
 Button, Form, Input, Popconfirm, message,
} from 'antd';
import React, { useState } from 'react';
import { useMutation, useQuery } from 'react-query';
import { archiveUser, getUserMe } from '../../../services/viewProfile';
import { GetUserByIdInterface } from '../EditProfile.interface';
import { useStore } from '../../../store/store';
import ActiveDeActiveModal from './ActiveDeActiveModal';

function ChangePasswordForm({
  isLoading,
  getUserByIdData,
  refetch,
}: {
  isLoading: boolean;
  getUserByIdData: GetUserByIdInterface;
  refetch: any;
}) {
  const router = useRouter();

  const {
    userId,
  }: {
    userId?: string;
  } = router.query;
  const { data: getMe } = useQuery(['getMe'], () => getUserMe());
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeDeactiveErrorMessage, setActiveDeactiveErrorMessage] = useState(null);

  const selectedTimezone = useStore((state: any) => state.selectedTimezone);

  const { mutate, isLoading: archivedLoading } = useMutation(
    (data: any) => archiveUser({ userId: Number(userId), data }),
    {
      onSuccess: async ({ message: responseMessage }: { message: string }) => {
        refetch();
        message.success({
          content: responseMessage,
        });
      },
      onError: (err: any) => {
        if (
          err?.response?.data?.openModal
          && (getUserByIdData?.user?.role === 'TEACHER' || getUserByIdData?.user?.role === 'STUDENT')
        ) {
          setActiveDeactiveErrorMessage(err?.response?.data?.message);
          setIsModalOpen(true);
        } else {
          const errorMessage = err?.response?.data?.message || 'An error occurred';
          const formattedErrorMessage = errorMessage.replace(/<br>/g, '\n');
          message.error({
            content: formattedErrorMessage,
            style: {
              width: 600,
              margin: 'auto',
              textAlign: 'center',
              marginTop: '55px',
            },
          });
        }
      },
    },
  );

  const handleArchiveUser = (value: boolean) => {
    mutate({ archived: value.toString(), selectedTimezone });
  };

  const confirmArchive = (record: boolean) => () => {
    handleArchiveUser(record);
  };

  return (
    <div className="flex justify-center items-center flex-col w-full px-[0px]">
      {getMe && (getMe.role === 'ADMIN' || getMe.role === 'HR') ? (
        // Show Reset Password for ADMIN or HR
        <Form.Item
          label="Reset Password"
          name="password"
          rules={[
            {
              required: true,
              message: 'Enter new password',
            },
          ]}
          className="w-full passwordInput"
        >
          <Input.Password
            placeholder="*****"
            autoComplete="new-password"
            className="h-[30px] pl-[15px] text-[14px] font-[500] !text-[black] rounded-[30px]"
          />
        </Form.Item>
      ) : (
        // Show Old + New Password for other roles
        <div className="flex justify-center items-center flex-col w-full gap-x-[20px]">
          <Form.Item
            label="Old Password"
            name="oldPassword"
            rules={[
              {
                required: true,
                message: 'Enter your old password',
              },
            ]}
            className="w-full passwordInput"
          >
            <Input.Password
              placeholder="*****"
              autoComplete="new-password"
              className="h-[50px] pl-[15px] text-[20px] font-[500] !text-[black] rounded-[30px]"
            />
          </Form.Item>
          <Form.Item
            label="New Password"
            name="password"
            rules={[
              {
                required: true,
                message: 'Enter your new password',
              },
            ]}
            className="w-full passwordInput"
          >
            <Input.Password
              placeholder="*****"
              autoComplete="new-password"
              className="h-[50px] pl-[15px] text-[20px] font-[500] !text-[black] rounded-[30px]"
            />
          </Form.Item>
        </div>
      )}

      <div className="flex justify-center items-center max-w-[300px] w-full mt-3 h-[70px] rounded-[20px]  bg-[#c3cad927] ">
        <div className="flex justify-center items-center max-w-full   ">
          <Button
            htmlType="submit"
            disabled={isLoading}
            className="flex justify-center items-center  text-[14px] font-[500] !text-text_color border-hidden  hover:!text-text_color  bg-white max-w-full py-[18px] rounded-[21px] px-[15px] "
          >
            Change Password
          </Button>
        </div>
      </div>
      {getUserByIdData?.user?.role !== 'ADMIN' && getMe?.role === 'ADMIN' && (
        <div className="flex justify-center items-center w-full py-4">
          <Popconfirm
            title={!getUserByIdData?.user?.archived ? 'Active User?' : 'De-active User?'}
            description={
              !getUserByIdData?.user?.archived
                ? 'Are you sure you want to activate the User?'
                : 'Are you sure you want to deactivate the User?'
            }
            onConfirm={confirmArchive(!getUserByIdData?.user?.archived)}
            okText="Yes"
            cancelText="No"
          >
            <Button
              disabled={archivedLoading}
              className="flex justify-center items-center  text-[18px] font-[500] !text-white border-hidden  hover:!text-white  !bg-primary_color py-[20px] rounded-[21px] px-[20px] w-[300px] max-w-[300px] hover:!bg-primary_color"
            >
              {getUserByIdData?.user?.archived ? 'Active' : 'De-active'}
            </Button>
          </Popconfirm>
        </div>
      )}
      {isModalOpen && (
        <ActiveDeActiveModal
          isModalOpen={isModalOpen}
          setIsModalOpen={setIsModalOpen}
          activeDeactiveErrorMessage={activeDeactiveErrorMessage}
          getUserByIdData={getUserByIdData}
          confirmArchive={confirmArchive(!getUserByIdData?.user?.archived)}
        />
      )}
    </div>
  );
}

export default ChangePasswordForm;
