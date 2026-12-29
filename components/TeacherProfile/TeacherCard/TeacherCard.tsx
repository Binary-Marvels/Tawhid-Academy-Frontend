/* eslint-disable jsx-a11y/no-noninteractive-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/jsx-no-comment-textnodes */
import { Image } from 'antd';
import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { getTimezoneAbbreviation } from '../../../utils/getTimezoneTitle';
import TeacherStatsCards from './TeacherStatsCards';
import useTeacherStore from '../../../store/teacherStore';
import { getLoginUser } from '../../../utils/loginUser';

interface DataProps {
  profileImage: string;
  initial: string;
  name: string;
  activeStudents: string;
  startTime: string;
  endTime: string;
  country: string;
  totalCompleted: number;
  teacherNS: number;
  studentNS: number;
  earning: number;
  teacherUserId: string | null;
}

function TeacherCard({
  profileImage,
  initial,
  name,
  activeStudents,
  startTime,
  endTime,
  country,
  totalCompleted,
  teacherNS,
  studentNS,
  earning,
  teacherUserId,
}: DataProps) {
  const selectedTeacherId = useTeacherStore((state) => state.selectedTeacherId);
  const [isEarningVisible, setEarningVisible] = useState<boolean>(false);
  const { loginUserRole } = getLoginUser();
  const router = useRouter();

  const data = [
    {
      id: 1,
      icon: '/assets/icons/regular.svg',
      name: 'Total Completed',
      classes: totalCompleted,
      href: '/reports/student-no-show',
      type: 'COMPLETE',
    },
    {
      id: 2,
      icon: '/assets/icons/teacherNS.svg',
      name: 'Teacher No Show',
      classes: teacherNS,
      href: '/reports/student-no-show',
      type: 'TEACHER_NO_SHOW',
    },
    {
      id: 3,
      icon: '/assets/icons/studentNS.svg',
      name: 'Student No Show',
      classes: studentNS,
      href: '/reports/student-no-show',
      type: 'STUDENT_NO_SHOW',
    },
    {
      id: 4,
      icon: '/assets/icons/earning.svg',
      name: 'Your Earnings',
      classes: earning,
      href: '/reports/student-no-show',
    },
  ];

  return (
    <div className="border-[1px] border-solid border-[#8E8E93] p-4 rounded-[20px] flex flex-col gap-3 w-full min-h-[200px] tablet:min-h-fit shadow-md">
      <div className="w-full flex flex-row gap-[10px]">
        <div>
          {profileImage ? (
            <Image
              src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${profileImage}`}
              preview={false}
              alt=""
              className="rounded-full !h-[80px] !w-[80px] tablet:!h-[60px] tablet:!w-[60px]"
            />
          ) : (
            <div className="rounded-full !h-[80px] !w-[80px] tablet:!h-[60px] tablet:!w-[60px] bg-primary_color flex justify-center items-center text-white text-[28px] tablet:text-[24px] font-bold !uppercase">
              {initial}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-[12px] justify-center w-full">
          <div>
            <h2
              className="text-black font-medium text-[16px] tablet:text-[14px] !leading-4 cursor-pointer"
              onClick={() => {
                router.push(`/view-profile/teacher-profile?userId=${teacherUserId}`);
              }}
            >
              {name}
            </h2>
          </div>
          <div className="w-full flex flex-row flex-wrap gap-[20px] ">
            <div
              role="button"
              tabIndex={0}
              onClick={() => router.push(
                  `/users?tab=STUDENT${loginUserRole !== 'TEACHER' && `&tId=${selectedTeacherId}`}`,
                )}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  router.push(
                    `/users?tab=STUDENT${loginUserRole !== 'TEACHER' && `&tId=${selectedTeacherId}`}`,
                  );
                }
              }}
              className="cursor-pointer"
            >
              <h4 className="text-[#8E8E93] font-normal text-[15px] tablet:text-[13px] !leading-3">
                Active Students
              </h4>
              <h4 className="text-black font-medium text-[14px] !leading-4 pt-[3px] tablet:text-[12px]">
                {activeStudents}
              </h4>
            </div>
            <div>
              <h4 className="text-[#8E8E93] font-normal text-[15px] !leading-3 tablet:text-[12px]">
                Working Hours
              </h4>
              <h4 className="text-black font-medium text-[14px]  tablet:text-[12px] !leading-4 pt-[3px]">
                {startTime}
                {' '}
                -
                {endTime}
                {' '}
                {getTimezoneAbbreviation(country)}
              </h4>
            </div>
            {/* <div>
              <h4 className="text-[#8E8E93] font-normal text-[15px] !leading-3">Time zone</h4>
              <h4 className="text-black font-medium text-[14px] !leading-4 pt-[3px]">
                {getTimezoneFullName(country)}
              </h4>
            </div> */}
          </div>
        </div>
      </div>
      <div className="stats-grid w-full">
        <TeacherStatsCards
          data={data}
          isEarningVisible={isEarningVisible}
          setEarningVisible={setEarningVisible}
        />
      </div>
    </div>
  );
}

export default TeacherCard;
