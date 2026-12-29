import React, { useEffect } from 'react';
import {
 Button, DatePicker, message, Tabs, Tooltip,
} from 'antd';
import { useRouter } from 'next/router';
// import { useQuery } from 'react-query';
import { CalendarOutlined, ReloadOutlined } from '@ant-design/icons';
import { useQuery, useQueryClient } from 'react-query';
import dayjs from 'dayjs';
import ProfileHeader from './ProfileHeader';
import StatsTab from './StatsTab';
import SessionTab from './SessionTab';
import ProgressTab from './ProgressTab';
import StudentSelect from './StudentSelect';
import { getLoginUser } from '../../utils/loginUser';
// import ReportsTab from './ReportsTab';
import useStudentStore from '../../store/studentStore';
// import { getUserMe } from '../../services/viewProfile';
import ActivityTab from './ActivityTab';
import KalmaTab from './KalmaTab';
import DuaTab from './DuaTab';
import MushafTab from './MushafTab';
import useStudentMushafEnrollment from '../../hooks/useStudentMushafEnrollment';
import { getStudentStats } from '../../services/student.service';
import { useStore } from '../../store/store';

const { RangePicker } = DatePicker;

function StudentDashboard() {
  const router = useRouter();
  const { loginUserRole, loginUserData } = getLoginUser();
  const activeKey = (router.query.tab as string) ?? 'stats';
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const selectedStudentId = useStudentStore((state: any) => state.selectedStudentId);
  const setStudentPoints = useStudentStore((state: any) => state.setStudentPoints);
  const setStudentStats = useStudentStore((state: any) => state.setStudentStats);
  const studentStatsRefetch = useStudentStore((state: any) => state.studentStatsRefetch);
  const studentSessionsRefetch = useStudentStore((state: any) => state.studentSessionsRefetch);
  const studentProgressRefetch = useStudentStore((state: any) => state.studentProgressRefetch);
  const studentReportsRefetch = useStudentStore((state: any) => state.studentReportsRefetch);
  const setStudentStatsRefetch = useStudentStore((state: any) => state.setStudentStatsRefetch);
  const startDate = useStudentStore((state: any) => state.studentStatStartDate);
  const setStartDate = useStudentStore((state: any) => state.setStudentStatStartDate);
  const endDate = useStudentStore((state: any) => state.studentStatEndDate);
  const setEndDate = useStudentStore((state: any) => state.setStudentStatEndDate);

  const { refetch } = useQuery(
    [
      'get-student-stats',
      selectedStudentId,
      loginUserData?.id,
      selectedTimezone,
      startDate,
      endDate,
    ],
    () => getStudentStats({
        userId: loginUserRole === 'STUDENT' ? loginUserData?.id : selectedStudentId,
        selectedTimezone,
        startDate,
        endDate,
      }),
    {
      onSuccess: (res: any) => {
        setStudentStats(res?.stats || {});
        setStudentPoints(res?.stats?.totalPoints || 0);
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      enabled: loginUserRole === 'STUDENT' ? !!loginUserData?.id : !!selectedStudentId,
    },
  );

  useEffect(() => {
    setStudentStatsRefetch(refetch);
    return () => setStudentStatsRefetch(null); // cleanup on unmount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refetch]);

  const queryClient = useQueryClient();

  // the Mushaf tab is only for students enrolled in the mushaf (disabled otherwise)
  const mushafEnrollment = useStudentMushafEnrollment(
    loginUserRole === 'STUDENT' ? loginUserData?.id : selectedStudentId,
  );
  const isMushafDisabled = !mushafEnrollment.isEnrolled;
  useEffect(() => {
    // on the Mushaf tab (or a ?tab=mushaf link) for a student without it: back to Stats
    if (activeKey === 'mushaf' && !mushafEnrollment.isLoading && isMushafDisabled) {
      router.replace('?tab=stats');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeKey, mushafEnrollment.isLoading, isMushafDisabled]);

  const handleTabChange = (key: string) => {
    router.push(`?tab=${key}`);
  };

  const tabItems = [
    { key: 'stats', label: 'Stats', children: <StatsTab /> },
    { key: 'session', label: 'Session', children: <SessionTab /> },
    { key: 'progress', label: 'Progress', children: <ProgressTab /> },
    // { key: 'reports', label: 'Reports', children: <ReportsTab studentId={studentId} /> },
    {
      key: 'activities',
      label: 'Activities',
      children: <ActivityTab />,
    },
    {
      key: 'kalmas',
      label: 'Kalmas',
      children: <KalmaTab />,
    },
    {
      key: 'duas',
      label: 'Duas',
      children: <DuaTab />,
    },
    // students see their own mushaf progress; staff the selected student's
    {
      key: 'mushaf',
      label: isMushafDisabled && !mushafEnrollment.isLoading ? (
        <Tooltip
          title={loginUserRole === 'STUDENT'
            ? 'You are not enrolled in a Mushaf course'
            : 'This student is not enrolled in a Mushaf course'}
        >
          <span>Mushaf</span>
        </Tooltip>
      ) : 'Mushaf',
      disabled: isMushafDisabled,
      children: <MushafTab />,
    },
  ];

  const RefreshData = () => {
    // refetch();
    if (activeKey === 'stats') {
      studentStatsRefetch();
    }
    if (activeKey === 'session') {
      studentSessionsRefetch();
    }
    if (activeKey === 'progress') {
      studentProgressRefetch();
    }
    if (activeKey === 'reports') {
      studentReportsRefetch();
    }
    if (activeKey === 'mushaf') {
      queryClient.invalidateQueries('student-mushaf-progress');
      queryClient.invalidateQueries('student-mushaf-chapter-progress');
      queryClient.invalidateQueries('bookmark-verses');
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-white pb-8">
      <div className="flex items-center justify-between h-[56px] px-[10px] gap-[10px]">
        <span
          className="font-roboto font-medium text-[24px] leading-[18px] mobilelg:text-[20px] mobilelg:leading-[16px] whitespace-nowrap"
          style={{ color: '#2F2F2F' }}
        >
          Dashboard
        </span>
        <div className="flex justify-center items-center gap-2">
          <Button
            onClick={() => RefreshData()}
            className="!p-2 !bg-primary_color !rounded-full"
            icon={<ReloadOutlined className="!text-[14px] !text-white" />}
          />

          {activeKey !== 'progress' && activeKey !== 'mushaf' && (
            <RangePicker
              value={[startDate, endDate]}
              format="DD - MMM - YYYY"
              allowClear={false}
              onChange={(dates) => {
                if (dates) {
                  setStartDate(dayjs(dates[0])?.startOf('day') || null);
                  setEndDate(dayjs(dates[1])?.endOf('day') || null);
                } else {
                  setStartDate(null);
                  setEndDate(null);
                }
              }}
              suffixIcon={<CalendarOutlined className="text-gray-500 text-sm" />}
              className="h-[30px] px-3 text-sm text-gray-700 mobilelg:max-w-[220px]"
              style={{ border: '1px solid #8E8E93', borderRadius: '10px' }}
            />
          )}

          {loginUserRole !== 'STUDENT' && (
            <div className="flex-1">
              <StudentSelect isActive />
            </div>
          )}
        </div>
      </div>

      <div className="w-full pt-[10px] px-[10px]">
        <ProfileHeader />
      </div>

      <div className="w-full mt-2 px-[10px]">
        <Tabs
          activeKey={activeKey}
          onChange={handleTabChange}
          items={tabItems}
          renderTabBar={(props, DefaultTabBar) => (
            <div>
              <DefaultTabBar {...props} style={{ borderBottom: 'none', marginBottom: 20 }} />
            </div>
          )}
          tabBarStyle={{ marginBottom: 0 }}
        />
      </div>
    </div>
  );
}

export default StudentDashboard;
