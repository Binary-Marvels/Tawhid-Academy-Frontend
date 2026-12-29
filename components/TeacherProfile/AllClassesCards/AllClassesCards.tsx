// AllClassesCards.tsx
/* eslint-disable react/require-default-props */
/* eslint-disable no-nested-ternary */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { Col, Image, Row } from 'antd';
import { useRouter } from 'next/router';
import React from 'react';
import useTeacherStore from '../../../store/teacherStore';
import { getLoginUser } from '../../../utils/loginUser';
import useStudentStore from '../../../store/studentStore';

interface CardsProps {
  userRole: 'TEACHER' | 'STUDENT';
  selectedTeacherId: number | null | undefined;
  selectedTeacher: number | null | undefined;
  selectedTeacherName: string | null;
  selectedStartDate?: any;
  selectedEndDate?: any;
}

function AllClassesCards({
  userRole,
  selectedTeacher,
  selectedTeacherId,
  selectedStartDate,
  selectedEndDate,
  selectedTeacherName,
}: CardsProps) {
  const router = useRouter();
  const teacherStats = useTeacherStore((state: any) => state?.teacherStats);
  const setActiveTab = useTeacherStore((state: any) => state?.setActiveTab);
  const studentStats = useStudentStore((state: any) => state.studentStats);
  const setStatus = useStudentStore((state: any) => state.setStudentActivityStatus);
  const { loginUserRole } = getLoginUser();

  const data = userRole === 'TEACHER'
      ? [
          {
            id: 1,
            name: 'Regular Completed',
            icon: '/assets/icons/demoCompleted.svg',
            data: teacherStats?.regular || 0,
          },
          {
            id: 2,
            name: 'Demos Completed',
            icon: '/assets/icons/demoCompleted.svg',
            data: teacherStats?.demo || 0,
            type: 'DEMO',
          },
          {
            id: 3,
            name: 'Cover up Completed',
            icon: '/assets/icons/lmsOrange.svg',
            data: teacherStats?.coverUp || 0,
          },
          {
            id: 4,
            name: 'Converted Demos',
            icon: '/assets/icons/quiz-yellow.svg',
            data: teacherStats?.convertedDemo || 0,
            type: 'DEMO_CONVERTED',
          },
          {
            id: 5,
            name: 'Activities Completed',
            icon: '/assets/icons/activitiesCompleted.svg',
            data: teacherStats?.activitiesCompleted || 0,
          },
          {
            id: 6,
            name: 'Warning',
            icon: '/assets/icons/teacherWarning.svg',
            data: teacherStats?.teacherWarning || 0,
          },
          {
            id: 7,
            name: 'Quizzes',
            icon: '/assets/icons/quiz-yellow.svg',
            data: teacherStats?.quizzes || 0,
          },
          {
            id: 8,
            name: 'Unpaid Slots',
            icon: '/assets/icons/unpaidSlots.svg',
            data: teacherStats?.unpaidSlots || 0,
          },
        ]
      : userRole === 'STUDENT'
        ? [
            {
              id: 1,
              name: 'Class Completed',
              data: studentStats?.classCompleted ?? 0,
              icon: '/assets/icons/demoCompleted.svg',
              bg: 'bg-[#E8F3FE]',
            },
            {
              id: 2,
              name: 'Course Completed',
              data: studentStats?.courseCompleted ?? 0,
              icon: '/assets/images/lmsGreen.svg',
              bg: 'bg-[#E4F6E9]',
            },
            {
              id: 3,
              name: 'Supplication Completed',
              data: studentStats?.supplicationCompleted ?? 0,
              icon: '/assets/images/hands.svg',
              bg: 'bg-[#E8F3FE]',
            },
            {
              id: 4,
              name: 'Cover up Completed',
              data: studentStats?.coverUpCompleted ?? 0,
              icon: '/assets/icons/lmsOrange.svg',
              bg: 'bg-[#FDEBE1]',
            },
            {
              id: 5,
              name: 'Activities Completed',
              data: studentStats?.activitiesCompleted ?? 0,
              icon: '/assets/icons/activitiesCompleted.svg',
              bg: 'bg-[#E4F6E9]',
            },
            {
              id: 6,
              name: 'Student No Show',
              data: studentStats?.studentNoShow ?? 0,
              icon: '/assets/icons/studentNS.svg',
              bg: 'bg-[#F1E9FB]',
            },
            {
              id: 7,
              name: 'Teacher No Show',
              data: studentStats?.teacherNoShow ?? 0,
              icon: '/assets/icons/teacherNS.svg',
              bg: 'bg-[#FBE7E7]',
            },
            {
              id: 8,
              name: 'Quiz Complete',
              data: studentStats?.quizComplete ?? 0,
              icon: '/assets/icons/quiz-yellow.svg',
              bg: 'bg-[#FDEBE1]',
            },
            {
              id: 9,
              name: 'Hours Completed',
              data: studentStats?.hoursCompleted ?? 0,
              icon: '/assets/icons/clockRed.svg',
              bg: 'bg-[#FBE7E7]',
            },
          ]
        : null;

  const getRoute = (info: any) => {
    if (info?.name === 'Warning' || info?.name === 'Unpaid Slots') {
      return `/teacher-logs?teacherId=${selectedTeacher ?? ''}&startDate=${selectedStartDate ?? ''}&endDate=${selectedEndDate ?? ''}&tName=${selectedTeacherName ?? ''}`;
    }
    if (info?.name === 'Quizzes') {
      return `/quiz-check?tId=${selectedTeacherId}&tName=${selectedTeacherName}`;
    }
    if (info?.name === 'Converted Demos') {
      return `/reports/student-no-show`;
    }
    if (info?.name === 'Demos Completed') {
      return `/reports/student-no-show`;
    }
    if (info?.name === 'Quiz Complete' && loginUserRole === 'STUDENT') {
      return `/quiz-check`;
    }
    if (info?.name === 'Course Completed') {
      return `/student-profile?tab=progress`;
    }
    if (info?.name === 'Supplication Completed') {
      return `/student-profile?tab=duas`;
    }
    if (info?.name === 'Activities Completed') {
      return userRole === 'STUDENT'
        ? `/student-profile?tab=activities`
        : `/reports/student-no-show`;
    }
    if (info?.name === 'Quiz Complete') {
      return `/student-profile?tab=progress`;
    }
    return '';
  };

  // Shared card body — used by both the STUDENT flex layout and TEACHER AntD Col layout
  const renderCard = (info: any) => {
    const route = getRoute(info);
    const isClickable = !!route;

    return (
      <div
        onClick={() => {
          if (info?.type) {
            setActiveTab(info?.type);
          }
          if (route) {
            if (info?.name === 'Activities Completed') {
              setStatus('COMPLETED');
            }
            router.push(route);
          }
        }}
        className={`border-[1px] border-solid border-[#D1D5DB] rounded-[20px] flex justify-between items-center p-4 h-[92px] maxTabletlg:h-[85px] tablet:h-[80px] mobilelg:h-[75px] bg-white ${
          isClickable ? 'cursor-pointer hover:shadow-md transition-shadow' : ''
        }`}
      >
        <div className="flex flex-col gap-2 w-full">
          <h2 className="text-[15px] leading-4 mobilelg:text-[13px] mobilelg:leading-3 font-normal text-[#6B7280] line-clamp-1">
            {info?.name}
          </h2>
          <h2 className="text-[28px] !leading-[28px] mobilelg:text-[22px] mobilelg:leading-[22px] font-semibold text-black">
            {info?.data}
          </h2>
        </div>
        {userRole === 'STUDENT' ? (
          <div
            className={`flex items-center justify-center rounded-full shrink-0 h-[45px] w-[45px] mobilelg:h-[34px] mobilelg:w-[34px] ${info?.bg ?? 'bg-gray-100'}`}
          >
            <Image
              src={info?.icon ?? '/assets/images/dummy.jpg'}
              alt=""
              preview={false}
              className="!h-[22px] !w-[22px] mobilelg:!h-[16px] mobilelg:!w-[16px]"
            />
          </div>
        ) : (
          <div>
            <Image
              src={info?.icon ?? '/assets/images/dummy.jpg'}
              alt=""
              preview={false}
              className="!h-[45px] !w-[45px] mobilelg:!h-[30px] mobilelg:!w-[30px]"
            />
          </div>
        )}
      </div>
    );
  };

  if (userRole === 'STUDENT' && data) {
    const firstRow = data.slice(0, 4);
    const secondRow = data.slice(4);

    return (
      <div className="flex flex-col gap-3 w-full">
        <div className="flex flex-wrap maxTabletlg:flex-col gap-3 w-full">
          {firstRow.map((info: any) => (
            <div key={info?.id} className="flex-1 min-w-[220px] maxTabletlg:min-w-0">
              {renderCard(info)}
            </div>
          ))}
        </div>
        <div className="flex flex-wrap maxTabletlg:flex-col gap-3 w-full">
          {secondRow.map((info: any) => (
            <div key={info?.id} className="flex-1 min-w-[180px] maxTabletlg:min-w-0">
              {renderCard(info)}
            </div>
          ))}
        </div>
      </div>
    );
  }

  // TEACHER: unchanged AntD grid layout
  return (
    <Row gutter={[12, 12]}>
      {data?.map((info: any) => (
        <Col key={info?.id} xxl={12} xl={12} lg={12} md={12} sm={24} xs={24}>
          {renderCard(info)}
        </Col>
      ))}
    </Row>
  );
}

export default AllClassesCards;
