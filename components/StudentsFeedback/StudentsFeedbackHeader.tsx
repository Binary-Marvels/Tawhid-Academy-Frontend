/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import TeacherSelect from '../Shared/TeacherSelect/TeacherSelect';
import useTeacherStore from '../../store/teacherStore';
import { getLoginUser } from '../../utils/loginUser';

function StudentsFeedbackHeader() {
  const router = useRouter();
  const { tId, tName }: any = router.query;
  const { loginUserData, loginUserRole } = getLoginUser();
  const { selectedTeacherName, setSelectedTeacherId, setSelectedTeacherName } = useTeacherStore();
  const [displayTeacherId, setDisplayTeacherId] = useState<number | null>(null);

  useEffect(() => {
    if (!router.isReady) return;
    if (loginUserRole === 'TEACHER') {
      setSelectedTeacherId(loginUserData?.id);
    } else if (tId && tName) {
      setDisplayTeacherId(tId);
      setSelectedTeacherId(tId);
      setSelectedTeacherName(tName);
    }
  }, [router.isReady, loginUserRole, tId, tName]);

  return (
    <div className="flex justify-between items-center border-[1px] border-t-[0px] border-x-[0px] border-solid border-[#E5E5EA] min-h-[72px] px-3 tablet:flex-col tablet:items-start tablet:gap-2 tablet:py-2">
      <h1 className="text-[15px] font-bold leading-[25px] text-[#F1AB16]">Student Feedback</h1>
      {loginUserRole !== "TEACHER" && (
        <div className="w-[160px] sm:w-[220px] lg:w-[260px]">
          <TeacherSelect
            teacherId={displayTeacherId}
            setTeacherId={setDisplayTeacherId}
            teacherName={selectedTeacherName}
            setTeacherName={setSelectedTeacherName}
            setUserId={(userId) => setSelectedTeacherId(userId ? Number(userId) : null)}
          />
        </div>
      )}
    </div>
  );
}

export default StudentsFeedbackHeader;
