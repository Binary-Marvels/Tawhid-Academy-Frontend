import React from 'react';
import { useQuery } from 'react-query';
import { Empty, Spin } from 'antd';
import UpcomingSessionCard from './UpcomingSessionCard';
import { useStore } from '../../../store/store';
import { getUpcomingSlotsTeacher } from '../../../services/teacherProfile';

function UpcomingSessions({ selectedTeacher, role }: { selectedTeacher: any; role: string }) {
  const selectedTimezone = useStore((state: any) => state?.selectedTimezone);

  const { data, isLoading } = useQuery(
    ['getTeacherProfile', selectedTeacher, selectedTimezone],
    () => getUpcomingSlotsTeacher({
        teacherId: selectedTeacher,
        timezone: role === 'TEACHER' ? 'Europe/London' : selectedTimezone,
        viewAll: false,
      }),
    {
      enabled: !!selectedTeacher && !!selectedTimezone && !!role,
    },
  );

  if (isLoading) {
    return (
      <>
        <div className="w-full flex justify-between items-center">
          <h2 className="pl-1 pb-3 text-[16px] !leading-4 font-medium">Upcoming Session</h2>
        </div>
        <div className="h-[300px] w-full flex justify-center items-center">
          <Spin />
        </div>
      </>
    );
  }

  if (data?.upcomingSlots?.length === 0) {
    return (
      <>
        <div className="w-full flex justify-between items-center">
          <h2 className="pl-1 pb-3 text-[16px] !leading-4 font-medium">Upcoming Session</h2>
        </div>
        <div className="h-[311px] w-full flex justify-center items-center">
          <Empty description="No Sessions" />
        </div>
      </>
    );
  }

  return (
    <>
      <div className="w-full flex justify-between items-center">
        <h2 className="pl-1 pb-3 text-[16px] tablet:text-[14px] tablet:!leading-[14px] !leading-4 font-medium">Upcoming Sessions</h2>
        {/* <h2 className="pl-1 pb-3 text-[16px]
         !leading-4 font-medium cursor-not-allowed text-gray-400">
          View all
        </h2> */}
      </div>
      <div className="min-h-[350px] maxTabletlg:h-fit w-full pr-1 mb-3 maxTabletlg:mb-5">
        <div className="flex flex-col gap-[11px]">
          {data?.upcomingSlots?.map((info: any) => (
            <UpcomingSessionCard key={info?.id} data={info} />
          ))}
        </div>
      </div>
    </>
  );
}

export default UpcomingSessions;
