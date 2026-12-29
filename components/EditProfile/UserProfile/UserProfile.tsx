import {
 Button, Form, Image, message,
} from 'antd';
import React, { Dispatch, SetStateAction, useState } from 'react';
import { CloseOutlined } from '@ant-design/icons';
import { useMutation, useQuery } from 'react-query';
import { useRouter } from 'next/router';
import UploadPhoto from '../../Shared/UploadPhoto/UploadPhoto';
import UploadOtherDoc from '../../Shared/UploadOtherDoc/UploadOtherDoc';
import ChangePasswordForm from '../ChangePasswordForm/ChangePasswordForm';
import {
  addDocument,
  changeDp,
  changePassword,
  deleteDocumnent,
  getUserMe,
} from '../../../services/viewProfile';
import { GetUserByIdInterface } from '../EditProfile.interface';
import { FileInterface } from '../../Shared/FileInterface/File.interface';
import StudentSlots from '../../Shared/StudentSlots/StudentSlots';
import UserShowProfile from '../../Shared/UserShowProfile/UserShowProfile';
import { deleteFile } from '../../../services/units';

interface PasswordChange {
  oldPassword?: string;
  password: string;
}

function UserProfile({
  setQueryEnabled,
  refetch,
  getUserByIdData,
  userDp,
  setUserDp,
}: {
  setQueryEnabled: Dispatch<SetStateAction<boolean>>;
  userDp: string | undefined;
  refetch: () => void;
  setUserDp: Dispatch<SetStateAction<string | undefined>>;
  getUserByIdData: GetUserByIdInterface;
}) {
  const [form] = Form.useForm();
  const { data: me } = useQuery(['getMe'], () => getUserMe(), {
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    keepPreviousData: true,
  });

  const router = useRouter();
  const {
    userId,
    userName,
  }: {
    userId?: string;
    userName?: string;
  } = router.query;
  const [fileList, setFileList] = useState<FileInterface[]>([]);

  const { mutate, isLoading } = useMutation(
    (data: PasswordChange) => changePassword({ userId, data }),
    {
      onSuccess: (res: { message: string }) => {
        const { message: successMessage } = res;
        message.success({
          content: successMessage,
          style: {
            width: 600,
            margin: 'auto',
            textAlign: 'center',
            marginTop: '55px',
          },
        });
        form.resetFields();
      },
      onError: (err: any) => {
        message.error({
          content: err?.response?.data.message,
          style: {
            width: 600,
            margin: 'auto',
            textAlign: 'center',
            marginTop: '55px',
          },
        });
      },
    },
  );

  const { mutate: deleteDoc } = useMutation(
    (fileId: number) => deleteDocumnent({ fileId, userId: userId ? +userId : undefined }),
    {
      onSuccess: ({ message: responseMessage }: { message: string }) => {
        setQueryEnabled(true);
        message.success({
          content: responseMessage,
          style: {
            marginTop: '55px',
          },
        });
        refetch();
      },
      onError: (err: any) => {
        message.error({
          content: err?.response?.data.message,
          style: {
            width: 600,
            margin: 'auto',
            textAlign: 'center',
            marginTop: '55px',
          },
        });
      },
    },
  );

  const { mutate: deletePhoto, isLoading: deletePhotoIsLoading } = useMutation(
    (fileId: number) => deleteFile({ fileId }),
    {
      onSuccess: ({ message: responseMessage }: { message: string }) => {
        message.success({
          content: responseMessage,
          style: {
            marginTop: '55px',
          },
        });
        setUserDp(undefined);
        refetch();
      },
      onError: (err: any) => {
        message.error({
          content: err?.response?.data.message,
          style: {
            width: 600,
            margin: 'auto',
            textAlign: 'center',
            marginTop: '55px',
          },
        });
      },
    },
  );

  const { mutate: uploadPhoto } = useMutation((data: any) => changeDp({ userId, data }), {
    onSuccess: ({ message: successMessage }: { message: string }) => {
      message.success({
        content: successMessage,
        style: {
          marginTop: '55px',
        },
      });
      setQueryEnabled(true);
      refetch();
      setQueryEnabled(true);
      setFileList([]);
    },
    onError: (err: any) => {
      message.error({
        content: err?.response?.data.message,
        style: {
          width: 600,
          margin: 'auto',
          textAlign: 'center',
          marginTop: '55px',
        },
      });
    },
  });

  const { mutate: addDoc, isLoading: AddDocLoading } = useMutation(
    (data: any) => addDocument({ userName, data }),
    {
      onSuccess: ({ message: successMessage }: { message: string }) => {
        setQueryEnabled(true);
        refetch();
        message.success({
          content: successMessage,
          style: {
            marginTop: '55px',
          },
        });
      },
      onError: (err: any) => {
        message.error({
          content: err?.response?.data.message,
          style: {
            width: 600,
            margin: 'auto',
            textAlign: 'center',
            marginTop: '55px',
          },
        });
      },
    },
  );

  const onPasswordChange = (value: PasswordChange) => {
    const changespassword = {
      oldPassword: value?.oldPassword && value?.oldPassword,
      password: value?.password,
    };
    mutate(changespassword);
  };

  const removeFileArrayDelete = (fileId: number) => {
    deleteDoc(fileId);
  };

  const deleteDp = () => {
    const dpFileId = getUserByIdData?.user?.File?.id;

    if (!dpFileId) {
      message.error('No display picture found to delete');
      return; // explicit return (undefined)
    }

    deletePhoto(dpFileId);
    // explicit return for consistent-return rule
  };

  return (
    <div className="flex justify-center items-center flex-col w-full px-[12px] gap-y-[20px] mobile:px-[15px]">
      <div className="w-full">
        <div className="flex justify-center items-center flex-col gap-y-[20px] w-full">
          {userDp ? (
            <div className="flex justify-center items-center h-[200px] w-full max-w-[200px] rounded-[10px] relative overflow-hidden">
              <Image
                src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${userDp}`}
                alt="img"
                preview={false}
                style={{
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  borderRadius: '10px',
                }}
              />

              <Button
                type="link"
                onClick={deleteDp}
                loading={deletePhotoIsLoading}
                disabled={deletePhotoIsLoading}
                className="flex justify-center items-center absolute !text-text_color hover:!text-[black] rounded-full w-[30px] h-[30px] bg-primary_color hover:!bg-primary_color top-2 right-2"
              >
                <CloseOutlined className="!text-white text-[20px] font-[700]" />
              </Button>
            </div>
          ) : (
            <UploadPhoto
              fileList={fileList}
              uploadButtonMutate
              uploadImg={uploadPhoto}
              setFileList={setFileList}
              aspect={1}
            />
          )}
        </div>
      </div>
      <div className="flex justify-center items-center w-full">
        {getUserByIdData?.user?.role !== 'STUDENT'
          && getUserByIdData?.user?.role !== 'ADMIN'
          && getUserByIdData?.user?.role !== 'LMS_MANAGER' && (
            <div className="flex justify-center items-center flex-col w-full gap-y-[20px]">
              <UploadOtherDoc
                title="file"
                AddDocLoading={AddDocLoading}
                removeFileArrayDelete={removeFileArrayDelete}
                addDoc={addDoc}
                mutate
              />
            </div>
          )}
      </div>
      <Form
        form={form}
        disabled={isLoading}
        onFinish={onPasswordChange}
        layout="vertical"
        className="w-full max-w-[400px]"
        autoComplete="new-password "
      >
        {(me?.role !== 'AGENT' && me?.role !== 'MAIN_SCHEDULER' && me?.role !== 'SCHEDULER') ? (
          <ChangePasswordForm
            isLoading={isLoading}
            refetch={refetch}
            getUserByIdData={getUserByIdData}
          />
        ) : (
          ''
        )}

        {userId
          && me?.role !== 'STUDENT'
          && me?.role !== 'TEACHER'
          && getUserByIdData?.user?.role === 'STUDENT' && (
            <div className="w-full h-full">
              <StudentSlots user={getUserByIdData?.user} getMe={me?.role} edit />
            </div>
          )}
      </Form>
      {(getUserByIdData?.user?.role === 'STUDENT'
        || getUserByIdData?.user?.role === 'TEACHER'
        || getUserByIdData?.user?.role === 'SCHEDULER'
        || getUserByIdData?.user?.role === 'MAIN_SCHEDULER') && (
        <div className="w-full mt-[20px]  ">
          <UserShowProfile user={getUserByIdData?.user} />
        </div>
      )}
    </div>
  );
}

export default UserProfile;
