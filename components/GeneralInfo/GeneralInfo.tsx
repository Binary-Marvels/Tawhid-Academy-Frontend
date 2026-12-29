import React from 'react';
import { useRouter } from 'next/router';
import InfoPage from './InfoPage/InfoPage';
import HeaderDetail from '../Shared/HeaderDetail/HeaderDetail';
import InfoPageTeacherView from './InfoPage/InfoPageTeacherView';

function GeneralInfo() {
  const router = useRouter();
  const { id } = router.query as any;
  const getData: any = localStorage.getItem('toheeda-academy');
  const getMe = JSON.parse(getData);
  return (
    <div className="w-full h-full overflow-hidden">
      <HeaderDetail id={id} title="Lesson" />
      <div className="w-full h-[calc(100%-80px)] overflow-y-hidden bg-[#FFFFFF] border relative rounded-bl-[10px]">
        <div className="w-full h-full p-[30px] mobile:p-[15px] overflow-y-auto">
          {getMe?.User?.role === 'TEACHER' ? <InfoPageTeacherView /> : <InfoPage />}
        </div>
      </div>
    </div>
  );
}

export default GeneralInfo;
