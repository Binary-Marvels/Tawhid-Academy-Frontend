import { DeleteOutlined, SwapOutlined } from '@ant-design/icons';
import {
  Button, Image, message, Popconfirm,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useMutation } from 'react-query';
import TransferClassesModal from '../../Shared/TransferClassesModal/TransferClassesModal';
import { archiveUser, deleteUserById } from '../../../services/viewProfile';
import ActiveDeActiveModal from '../../EditProfile/ChangePasswordForm/ActiveDeActiveModal';
import { useStore } from '../../../store/store';

function TeacherEditButtons({
  userRole,
  teacherId,
  teacherRole,
  userName,
  timezone,
  archived,
  setSelectedTeacher,
  refetch,
  refetchUser,
  teacherOptions,
}: {
  userRole?: string,
  teacherOptions: any
  setSelectedTeacher: any
  teacherId: number;
  teacherRole: string;
  userName: string;
  timezone: string
  archived: boolean
  refetch: any
  refetchUser: any
}) {
  const router = useRouter();
  const [isTransferModalOpen, setIsTransferModalOpen] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeDeactiveErrorMessage, setActiveDeactiveErrorMessage] = useState(null);
  const [getUserByIdData, setGetUserByIdData] = useState<any>(null);
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const [shouldDeleteUser, setShouldDeleteUser] = useState(false);
  const [deleteUserSuccess, setDeleteUserSuccess] = useState<boolean>(false);

  const { mutate, isLoading: archivedLoading } = useMutation(
    (archivedData: any) => archiveUser({
      userId: Number(archivedData?.id),
      data: { archived: archivedData?.archivedUser, selectedTimezone },
    }),
    {
      onSuccess: async ({ message: responseMessage }: { message: string }) => {
        refetchUser();
        message.success({
          content: responseMessage,
        });
      },
      onError: (err: any) => {
        if (err?.response?.data?.openModal && teacherRole === 'TEACHER') {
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

  const { mutate: deleteUser, isLoading: deleteUserLoading } = useMutation(
    (userId: number) => deleteUserById({ userId, timezone: selectedTimezone }),
    {
      onSuccess: ({ message: responseMessage }: { message: string }) => {
        refetch();
        setDeleteUserSuccess(true);
        message.success({
          content: responseMessage,
          style: {
            marginTop: '55px',
          },
        });
      },
      onError: (err: any) => {
        const errorMessage = err?.response?.data?.message || 'An error occurred';
        const formattedErrorMessage = errorMessage.replace(/<br>/g, '\n');
        if (
          err?.response?.data?.openModal
          && getUserByIdData
          && (getUserByIdData.role === 'TEACHER'
          )
        ) {
          setActiveDeactiveErrorMessage(err?.response?.data?.message);
          setIsModalOpen(true);
        } else {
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

  useEffect(() => {
    if (deleteUserSuccess) {
      setSelectedTeacher(teacherOptions?.length > 0 && teacherOptions[0]?.value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teacherOptions]);

  const handleArchivedUser = ({
    id,
    archive,
  }: {
    id: number;
    archive: boolean;
  }) => {
    mutate({ id, archivedUser: archive.toString() });
  };

  const confirmArchive = (value: any) => () => {
    setGetUserByIdData(value);
    handleArchivedUser({
      id: value?.id,
      archive: !value?.archived,
    });
  };

  const confirmDelete = (value: any) => async () => {
    setGetUserByIdData(value);
    setShouldDeleteUser(true);
  };

  useEffect(() => {
    if (shouldDeleteUser && getUserByIdData) {
      deleteUser(getUserByIdData?.id);
      setShouldDeleteUser(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shouldDeleteUser, getUserByIdData]);

  return (
    <div className="flex justify-center items-center flex-col gap-y-[5px]">
      <Button
        type="primary"
        onClick={() => router.push(
          `/edit-profile?userId=${teacherId}&userName=${userName}&userRole=${teacherRole}`,
        )}
        style={{ borderRadius: '6px', width: '100%' }}
        className="flex justify-start items-center  text-[16px]  !text-white  gap-x-[10px] hover:!text-white  px-[20px] bg-primary_color hover:!bg-primary_color"
      >
        <div className="flex justify-center items-center  w-[20px] h-[20px]">
          <Image
            src="/assets/icons/editT.svg"
            alt="img"
            preview={false}
            width="100%"
            height="100%"
          />
        </div>
        <div>Edit</div>
      </Button>

      <Popconfirm
        title="Archive User"
        description="Are you sure you want to Archive this User?"
        onConfirm={confirmDelete({ id: teacherId, role: teacherRole, timezone })}
        okText="Yes"
        cancelText="No"
      >
        <Button
          type="primary"
          loading={deleteUserLoading}
          style={{ borderRadius: '6px', width: '100%' }}
          className="flex justify-start items-center  text-[16px]  !text-white  gap-x-[10px] hover:!text-white px-[20px]   bg-primary_color hover:!bg-primary_color"
        >
          {!deleteUserLoading && (
            <div className="flex justify-center items-center  w-[20px] h-[20px]">
              <DeleteOutlined className="text-[#ffff]" />
            </div>
          )}
          <div>Delete</div>
        </Button>

      </Popconfirm>

      <Popconfirm
        title="Archive User"
        description="Are you sure you want to Archive this User?"
        onConfirm={confirmArchive({
          id: teacherId, role: teacherRole, timezone, archived,
        })}
        okText="Yes"
        cancelText="No"
      >
        <Button
          type="primary"
          loading={archivedLoading}
          style={{ borderRadius: '6px', width: '100%' }}
          className="flex justify-start items-center  text-[16px]  !text-white  gap-x-[10px] hover:!text-white px-[20px] bg-primary_color hover:!bg-primary_color"
        >
          {!archivedLoading && (
            <div className="flex justify-center items-center  w-[20px] h-[20px]">
              <Image
                src="/assets/icons/archiveT.svg"
                alt="img"
                preview={false}
                width="100%"
                height="100%"
              />
            </div>
          )}
          <div>
            {archived ? 'Un-archive' : 'Archive'}
          </div>
        </Button>

      </Popconfirm>

      {userRole !== 'HR' ? (
        <>
          <Button
            type="primary"
            onClick={() => setIsTransferModalOpen(true)}
            style={{ borderRadius: '6px', width: '100%' }}
            className="flex justify-start items-center  text-[16px]  !text-white  gap-x-[10px] hover:!text-white  px-[20px] bg-primary_color hover:!bg-primary_color "
          >
            <div className="flex justify-center items-center  w-[20px] h-[20px]">
              <SwapOutlined className="text-[#ffff]" />
            </div>
            <div>
              Transfer
            </div>
          </Button>

          <TransferClassesModal
            teacherId={teacherId}
            teacherRole={teacherRole}
            isModalOpen={isTransferModalOpen}
            setIsModalOpen={setIsTransferModalOpen}
          />

          {
            isModalOpen && (
              <ActiveDeActiveModal
                isModalOpen={isModalOpen}
                setIsModalOpen={setIsModalOpen}
                activeDeactiveErrorMessage={activeDeactiveErrorMessage}
                getUserByIdData={getUserByIdData}
              />
            )
          }
        </>
      ) : <> </>}
    </div>
  );
}

TeacherEditButtons.defaultProps = {
  userRole: undefined,
};
export default TeacherEditButtons;
