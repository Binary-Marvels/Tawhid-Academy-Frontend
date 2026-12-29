import React, { useEffect } from 'react';
import { message } from 'antd';
import { useQuery } from 'react-query';
import TodaySession from './TodaySession';
import SessionsOverview from './SessionsOverview';
import UpcomingSessionsTable from './UpcomingSessionsTable';
import WeeklySchedule from './WeeklySchedule';
import QuickActions from './QuickActions';
import { getUpcomigStudentSlots } from '../../services/student.service';
import { useStore } from '../../store/store';
import { getLoginUser } from '../../utils/loginUser';
import useStudentStore from '../../store/studentStore';

function SessionTab() {
  const { loginUserData, loginUserRole } = getLoginUser();
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const currentComputerTimezone = useStore((state: any) => state.currentComputerTimezone);
  const effectiveTimezone = selectedTimezone || currentComputerTimezone;
  const selectedStudentId = useStudentStore((state: any) => state.selectedStudentId);
  const setStudentSessionsRefetch = useStudentStore(
    (state: any) => state.setStudentSessionsRefetch,
  );

  const { data, isLoading, refetch } = useQuery(
    ['get-student-upcoming-sessions', loginUserData?.id, selectedStudentId, effectiveTimezone],
    () => getUpcomigStudentSlots({
        userId: loginUserRole === 'STUDENT' ? loginUserData?.id : selectedStudentId,
        selectedTimezone: effectiveTimezone,
      }),
    {
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      enabled: loginUserRole === 'STUDENT' ? !!loginUserData?.id : !!selectedStudentId,
    },
  );

  useEffect(() => {
    setStudentSessionsRefetch(refetch);
    return () => setStudentSessionsRefetch(null); // cleanup on unmount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refetch]);

  return (
    <div className="flex flex-row maxTabletlg:flex-col gap-[15px] w-full items-start">
      {/* Left column: Today session, sessions overview and upcoming sessions */}
      <div className="flex-[2] min-w-0 maxTabletlg:w-full flex flex-col gap-[15px]">
        <TodaySession session={data?.currentSession} loading={isLoading} />
        <SessionsOverview />
        <UpcomingSessionsTable upcomingSlots={data?.upcomingSlots} loading={isLoading} />
      </div>

      {/* Right column: Weekly schedule and quick action */}
      <div className="flex-[1] min-w-0 maxTabletlg:w-full flex flex-col gap-[15px]">
        <WeeklySchedule weekSchedule={data?.weekSchedule} loading={isLoading} />
        <QuickActions />
      </div>
    </div>
  );
}

export default SessionTab;
