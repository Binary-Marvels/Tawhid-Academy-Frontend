import React from 'react';
import AttendanceStatsCards from '../StudentAttendanceReport/AttendanceStatsCards';
import useStudentStore from '../../store/studentStore';
import { getLoginUser } from '../../utils/loginUser';

function SessionsOverview() {
  const { loginUserRole, loginUserData } = getLoginUser();
  const selectedStudentId = useStudentStore((state: any) => state.selectedStudentId);
  const startDate = useStudentStore((state: any) => state.studentStatStartDate);
  const endDate = useStudentStore((state: any) => state.studentStatEndDate);
  const studentId = loginUserRole === 'STUDENT' ? loginUserData?.id : selectedStudentId;

  return (
    <div
      className="flex flex-col gap-[12px] w-full bg-white rounded-[10px] p-[15px] mobilelg:p-[12px]"
      style={{ border: '1px solid #8E8E9333' }}
    >
      <div className="flex flex-row items-center justify-between gap-[10px] w-full flex-wrap">
        <span className="font-roboto font-medium text-[16px] leading-[16px] text-black">
          Sessions Overview
        </span>
      </div>
      <AttendanceStatsCards studentId={studentId} startDate={startDate} endDate={endDate} />
    </div>
  );
}

export default SessionsOverview;
