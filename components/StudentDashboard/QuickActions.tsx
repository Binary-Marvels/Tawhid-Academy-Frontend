import React from 'react';
import { useQuery } from 'react-query';
import RateTeacherCard from './Cards/RateTeacherCard';
import ReferFriendCard from './Cards/ReferFriendCard';
import RateExperienceCard from './Cards/RateExperienceCard';
import useStudentStore from '../../store/studentStore';
import { getUserByID } from '../../services/viewProfile';
import { getLoginUser } from '../../utils/loginUser';

function QuickActions() {
  const selectedStudentId = useStudentStore((state: any) => state.selectedStudentId);
  const { loginUserRole, loginUserData } = getLoginUser();
  const studentId = loginUserRole === 'STUDENT' ? loginUserData?.id : selectedStudentId;

  const { data: studentUser } = useQuery(
    ['get-user-by-id', studentId],
    () => getUserByID({ userId: studentId }),
    { enabled: !!studentId },
  );
  const referrerName = studentUser?.user?.Student?.guardianName ?? '';

  return (
    <div className="flex flex-col gap-[12px] w-full bg-white rounded-[10px] p-[15px] mobilelg:p-[12px]" style={{ border: '1px solid #8E8E9333' }}>
      <span className="font-roboto font-medium text-[16px] leading-[16px] text-black">Quick Action</span>
      <div className="flex flex-col gap-[10px]">
        <RateTeacherCard />
        <ReferFriendCard userId={studentId} referrerName={referrerName} />
        <RateExperienceCard />
      </div>
    </div>
  );
}

export default QuickActions;
