import {
 Avatar, Col, Image, Row,
} from 'antd';
import React from 'react';
import { UserOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import TeacherEditButtons from '../TeacherEditButtons/TeacherEditButtons';
import useWindowSize from '../../../hooks/windowDimensions';
import { convertTimezoneNew } from '../../../utils/timezone.utils';

function TeacherInfo({
  teacher,
  setSelectedTeacher,
  refetch,
  refetchUser,
  userRole,
  teacherOptions,
}: {
  teacher: any;
  setSelectedTeacher: any;
  refetch: any;
  refetchUser: any;
  userRole: string;
  teacherOptions: any;
}) {
  const { width } = useWindowSize();

  const timeStringStart = teacher?.Teacher?.availableTimeStart
    && convertTimezoneNew(
      teacher?.Teacher?.availableTimeStart,
      teacher?.Teacher?.timezone?.split('-')[0],
    );

  const timeStringEnd = teacher?.Teacher?.availableTimeEnd
    && convertTimezoneNew(
      teacher?.Teacher?.availableTimeEnd,
      teacher?.Teacher?.timezone?.split('-')[0],
    );

  return (
    <div className="flex justify-start items-center w-full ">
      <Row gutter={[16, 16]} className="flex justify-center items-end w-full   px-[10px] ">
        <Col
          xs={24}
          sm={24}
          md={24}
          lg={4}
          xl={4}
          xxl={4}
          className="flex justify-between items-start w-full gap-x-[10px]  "
        >
          {teacher?.File?.url ? (
            <div className="flex justify-center items-st w-full tabletlg:w-[200px] h-[200px] ">
              <Image
                src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${teacher?.File?.url}`}
                className="object-cover"
                preview={false}
                width="100%"
                height="100%"
              />
            </div>
          ) : (
            <div className="flex justify-center items-st w-full    tabletlg:w-[200px] h-[200px] ">
              <Avatar
                className="!rounded-[21px]"
                shape="square"
                style={{ width: '100%', height: '200px' }}
                icon={
                  <UserOutlined className="flex justify-center items-center w-full h-full text-[100px] " />
                }
              />
            </div>
          )}
          {width <= 992 && (userRole === 'ADMIN' || userRole === 'HR') && (
            <div>
              <TeacherEditButtons
                userRole={userRole}
                setSelectedTeacher={setSelectedTeacher}
                teacherOptions={teacherOptions}
                refetch={refetch}
                teacherId={teacher?.id}
                teacherRole={teacher?.role}
                userName={teacher?.username}
                timezone={teacher?.Teacher?.timezone}
                archived={teacher?.archived}
                refetchUser={refetchUser}
              />
            </div>
          )}
        </Col>
        <Col
          xs={24}
          sm={24}
          md={24}
          lg={20}
          xl={20}
          xxl={20}
          className=" flex justify-start items-start  gap-x-[20px] py-[20px] mobile:flex-col gap-y-[15px] "
        >
          <div className="flex justify-start items-center w-full flex-col  gap-[15px] ml-6">
            <div className="flex justify-start items-center w-full gap-x-[10px] ">
              <div className="flex justify-center items-center text-[18px] text-text_color font-medium ">
                Name:
              </div>
              <div className="flex justify-center items-center text-[18px]  text-text_color  font-normal ">
                {`${teacher?.Teacher?.firstName} ${teacher?.Teacher?.lastName}`}
              </div>
            </div>
            {userRole !== 'TEACHER' && userRole !== 'LMS_MANAGER' && (
              <div className="flex justify-start items-center w-full gap-x-[10px] ">
                <div className="flex justify-center items-center text-[18px] text-text_color font-medium ">
                  Email:
                </div>
                <div className="flex justify-center items-center text-[18px] text-text_color font-normal ">
                  {teacher?.email ? teacher?.email : '---'}
                </div>
              </div>
            )}
            <div className="flex justify-start items-center w-full gap-x-[10px] ">
              <div className="flex justify-center items-center text-[18px] text-text_color font-medium ">
                Zoom Link:
              </div>
              <div className="flex justify-center items-center text-[18px]   text-text_color font-normal ">
                {teacher?.Teacher?.zoomId ? teacher?.Teacher?.zoomId : '---'}
              </div>
            </div>
            {userRole !== 'TEACHER' && userRole !== 'LMS_MANAGER' && (
              <div className="flex justify-start items-center w-full gap-x-[10px] ">
                <div className="flex justify-center items-center text-[18px] text-text_color   font-medium ">
                  Phone:
                </div>
                <div className="flex justify-center items-center text-[18px]  text-text_color font-normal ">
                  {teacher?.Teacher?.phone}
                </div>
              </div>
            )}
            {userRole !== 'TEACHER' && userRole !== 'LMS_MANAGER' && (
              <div className="flex justify-start items-center w-full gap-x-[10px] ">
                <div className="flex justify-center items-center text-[18px] text-text_color  font-medium ">
                  Alt Phone:
                </div>
                <div className="flex justify-center items-center text-[18px]  text-text_color font-normal ">
                  {teacher?.Teacher?.alternatePhone ? teacher?.Teacher?.alternatePhone : '---'}
                </div>
              </div>
            )}
          </div>
          <div className="flex justify-start items-center w-full flex-col  gap-[15px]">
            <div className="flex justify-start items-center w-full gap-x-[10px] ">
              <div className="flex justify-center items-center text-[18px]  text-text_color font-medium ">
                Timezone:
              </div>
              <div className="flex justify-center items-center text-[18px]  text-text_color font-normal ">
                {teacher?.Teacher?.timezone?.split('-')[0]}
              </div>
            </div>
            <div className="flex justify-start items-center w-full gap-x-[10px] ">
              <div className="flex justify-center items-center text-[18px]  text-text_color font-medium ">
                Availability:
              </div>
              <div className="flex justify-center items-center text-[18px]  text-text_color font-normal ">
                {`${dayjs(timeStringStart, 'HH:mm').format('hh:mm A')} - ${dayjs(
                  timeStringEnd,
                  'HH:mm',
                ).format('hh:mm A')}`}
              </div>
            </div>
            <div className="flex justify-start items-center w-full gap-x-[10px] ">
              <div className="flex justify-center items-center capitalize  text-[18px] text-text_color font-medium ">
                {`${teacher?.Teacher?.PayType.toLowerCase()}:`}
              </div>
              <div className="flex justify-center items-center text-[18px]  text-text_color font-normal ">
                {teacher?.Teacher?.wageRate ? teacher?.Teacher?.wageRate : '---'}
              </div>
            </div>
            {teacher?.Teacher?.PayType === 'WAGE' && (
              <div className="flex justify-start items-center w-full gap-x-[10px] ">
                <div className="flex justify-center items-center text-[18px] text-text_color font-medium ">
                  Salary:
                </div>
                <div className="flex justify-center items-center text-[18px] text-text_color font-normal ">
                  {teacher?.Salary?.salary !== '-' ? teacher?.Salary?.salary : '---'}
                </div>
              </div>
            )}
            <div className="flex justify-start items-center w-full gap-x-[10px] ">
              <div className="flex justify-center items-center text-[18px] text-text_color font-medium ">
                Students:
              </div>
              <div className="flex justify-center items-center text-[18px] text-text_color  font-normal ">
                {/* eslint-disable-next-line no-underscore-dangle */}
                {teacher?.Teacher?._count?.Student ? teacher?.Teacher?._count?.Student : '---'}
              </div>
            </div>
          </div>
          {width >= 992 && (userRole === 'ADMIN' || userRole === 'HR') && (
            <div>
              <TeacherEditButtons
                userRole={userRole}
                refetch={refetch}
                setSelectedTeacher={setSelectedTeacher}
                teacherOptions={teacherOptions}
                teacherId={teacher?.id}
                teacherRole={teacher?.role}
                userName={teacher?.username}
                timezone={teacher?.Teacher?.timezone}
                archived={teacher?.archived}
                refetchUser={refetchUser}
              />
            </div>
          )}
        </Col>
      </Row>
    </div>
  );
}

export default TeacherInfo;
