/* eslint-disable no-nested-ternary */
import { useRouter } from 'next/router';
import React from 'react';
import { useQuery } from 'react-query';
import {
 Avatar, Col, Empty, Form, Image, message, Row, Spin,
} from 'antd';
import { FileOutlined, UserOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { getUserByID, getUserMe } from '../../services/viewProfile';
import ProfileTopbar from './ProfileTopbar/ProfileTopbar';
import BasicInformationUserFrom from '../Shared/Forms/UpdateForm/BasicInformationUserForm/BasicInformationUserFrom';
import AgentForm from '../Shared/Forms/UpdateForm/AgentForm/AgentForm';
import StudentForm from '../Shared/Forms/UpdateForm/StudentForm/StudentForm';
import HRForm from '../Shared/Forms/UpdateForm/HRForm/HRForm';
import TeacherForm from '../Shared/Forms/UpdateForm/TeacherForm/TearcherForm';
import SchedularForm from '../Shared/Forms/UpdateForm/SchedularForm/SchedularForm';
import MainSchedularForm from '../Shared/Forms/UpdateForm/MainSchedularForm/MainSchedularForm';
import AdminForm from '../Shared/Forms/UpdateForm/AdminForm/AdminForm';
import StudentSlots from '../Shared/StudentSlots/StudentSlots';
import UserShowProfile from '../Shared/UserShowProfile/UserShowProfile';
import getCreatedByName from '../../utils/getCreatedByName';

function ProfileView() {
  const router = useRouter();
  const { data: me } = useQuery(['getMe'], () => getUserMe(), {
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    keepPreviousData: true,
  });
  const { userId }: { userId?: string } = router.query;
  const { data, isLoading, isError } = useQuery(
    ['getUser', userId],
    () => getUserByID({ userId }),
    {
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      enabled: !!userId,
    },
  );

  if (isError) {
    return (
      <div className="flex justify-center items-center h-full w-full">
        <Empty description="No user Found!" />
      </div>
    );
  }

  let role: string | null = null;

  if (data?.user?.role === 'STUDENT') {
    role = 'Student';
  } else if (data?.user?.role === 'AGENT') {
    role = 'Agent';
  } else if (data?.user?.role === 'TEACHER') {
    role = 'Teacher';
  } else if (data?.user?.role === 'HR') {
    role = 'Hr';
  } else if (data?.user?.role === 'SCHEDULER') {
    role = 'Scheduler';
  } else if (data?.user?.role === 'MAIN_SCHEDULER') {
    role = 'MainScheduler';
  } else if (data?.user?.role === 'ADMIN') {
    role = 'Admin';
  } else if (data?.user?.role === 'LMS_MANAGER') {
    role = 'LmsManager';
  }

  const userData = role && data?.user?.role ? data?.user?.[role] : undefined;
  const createdAt = dayjs(data?.user?.createdAt).format('DD-MM-YY');
  const createdBy = data?.user?.createdBy;
  const createdByRole = createdBy?.role;

  return (
    <div className="flex justify-center items-center w-full pl-[10px]">
      {!isLoading ? (
        <div className="w-full">
          <ProfileTopbar
            username={data?.user?.username}
            userFirstName={userData?.firstName}
            data={data?.user}
          />
          <Row
            className="bg-white flex justify-center items-start mb-[20px] h-full "
            style={{
              borderBottomRightRadius: '21px',
              borderBottomLeftRadius: '21px',
            }}
          >
            <Col
              className="flex justify-center items-center flex-col gap-y-[20px] px-[20px]"
              xs={24}
              sm={24}
              md={8}
              lg={8}
              xl={8}
              xxl={8}
            >
              <div className="flex justify-between items-center w-full mobilelg:flex-col">
                <div className="w-full h-full pt-[10px]">
                  <span className="text-[18px] font-[500] !text-text_color">Creation Date: </span>
                  <span className="text-[18px] !text-text_color">{createdAt}</span>
                </div>
                {createdBy && (
                  <div className="w-full h-full pt-[10px] text-right mobilelg:text-left">
                    <span className="text-[18px] font-[500] !text-text_color">Created By: </span>
                    <span className="text-[18px] !text-text_color">
                      {getCreatedByName(createdBy)}
                      (
                      {createdByRole}
                      )
                    </span>
                  </div>
                )}
              </div>
              <div className="w-full h-full pt-[40px]">
                <div className="flex justify-center items-center flex-col w-full px-[12px] gap-y-[20px] mobile:px-[15px]">
                  <div className="flex justify-center tablet:items-center items-center flex-col gap-y-[20px] w-full">
                    {data?.user?.File ? (
                      <div className="flex justify-center items-center h-[200px] relative w-full max-w-[200px] rounded-[21px] mb-[20px] overflow-hidden">
                        <Image
                          src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${data?.user?.File?.url}`}
                          alt="img"
                          preview={false}
                          style={{
                            width: '100%',
                            height: '100%',
                            objectFit: 'cover',
                            borderRadius: '21px',
                          }}
                        />
                      </div>
                    ) : (
                      <Avatar
                        shape="square"
                        className="flex !rounded-[21px] justify-center items-center w-full max-w-[300px] h-[250px]"
                        icon={<UserOutlined className="text-[70px]" />}
                      />
                    )}
                  </div>
                </div>
                {userData?.File && (
                  <div className="flex justify-center items-center flex-col w-full pt-8 px-[12px] gap-y-[20px] mobile:px-[15px]">
                    <div className="flex justify-start tablet:justify-center items-center w-full text-[18px] font-[500] !text-text_color mb-[20px] ">
                      Other Documents
                    </div>
                    {userData?.File?.length > 0 ? (
                      <div className="flex flex-col justify-start items-start w-full ">
                        {role
                          && userData?.File?.map((item: any) => (
                            <div
                              className="flex justify-start items-start w-full gap-x-[10px] "
                              key={item?.url}
                            >
                              <div className="flex justify-center items-center !text-text_color text-[16px]  ">
                                <FileOutlined />
                              </div>
                              <a
                                href={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${item?.url}`}
                                className="!text-text_color text-[16px] whitespace-nowrap
                                overflow-hidden overflow-ellipsis w-full max-w-[300px]"
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                {item?.url}
                              </a>
                            </div>
                          ))}
                      </div>
                    ) : (
                      <Empty description="No Documents Found!" />
                    )}
                  </div>
                )}
                {userId
                  && me?.role !== 'STUDENT'
                  && me?.role !== 'TEACHER'
                  && data?.user?.role === 'STUDENT' && (
                    <div className="w-full h-full">
                      <StudentSlots getMe={me?.role} user={data?.user} />
                    </div>
                  )}
                {(data?.user?.role === 'STUDENT'
                  || data?.user?.role === 'TEACHER'
                  || data?.user?.role === 'SCHEDULER'
                  || data?.user?.role === 'MAIN_SCHEDULER') && (
                  <div className="w-full mt-[20px]">
                    <UserShowProfile user={data?.user} />
                  </div>
                )}
              </div>
            </Col>
            <Col
              className="flex justify-center flex-col items-center w-full pb-[40px] tablet:pt-[12px] pt-[60px]  px-[30px]  tablet:!border-hidden mobile:px-[15px]"
              xs={24}
              sm={24}
              md={16}
              lg={16}
              xl={16}
              xxl={16}
              style={{
                borderLeft: '2px solid #C3CAD9',
              }}
            >
              {data && (
                <Form
                  disabled
                  layout="vertical"
                  className="w-full max-w-[800px] mb-[30px]"
                  autoComplete="new-password"
                >
                  <BasicInformationUserFrom initialValues={data?.user} emailDisabled />

                  {data?.user?.role === 'AGENT'
                    ? data?.user && <AgentForm initialValues={data?.user} disabled />
                    : data?.user?.role === 'STUDENT'
                      ? data?.user && <StudentForm initialValues={data?.user} disabled />
                      : data?.user?.role === 'HR'
                        ? data?.user && <HRForm initialValues={data?.user} disabled />
                        : data?.user?.role === 'TEACHER'
                          ? data?.user && <TeacherForm initialValues={data?.user} disabled />
                          : data?.user?.role === 'SCHEDULER'
                            ? data?.user && <SchedularForm initialValues={data?.user} disabled />
                            : data?.user?.role === 'MAIN_SCHEDULER'
                              ? data?.user && (
                              <MainSchedularForm initialValues={data?.user} disabled />
                                )
                              : data?.user?.role === 'ADMIN' || data?.user?.role === 'LMS_MANAGER'
                                ? data?.user && (
                                <AdminForm
                                  initialValues={
                                        data?.user?.role === 'ADMIN'
                                          ? data?.user?.Admin
                                          : data?.user?.LmsManager
                                      }
                                  disabled
                                />
                                  )
                                : ''}
                </Form>
              )}
            </Col>
          </Row>
        </div>
      ) : (
        <div className="flex justify-center items-center w-full min-h-[70vh] h-full">
          <Spin />
        </div>
      )}
    </div>
  );
}

export default ProfileView;
