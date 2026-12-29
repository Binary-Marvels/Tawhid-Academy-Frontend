// ActivitiesCompletedTable.tsx
import React from 'react';
import {
 Button, Empty, Image, Table, Tag,
} from 'antd';
import { useQuery } from 'react-query';
import dayjs from 'dayjs';
import { useRouter } from 'next/router';
import { getActivitiesByStudentId } from '../../../services/activity';
import useStudentStore from '../../../store/studentStore';
import { getLoginUser } from '../../../utils/loginUser';

const statusConfig: Record<string, { color: string; bg: string }> = {
  Reading: { color: '#2F80ED', bg: '#EAF3FF' },
  COMPLETED: { color: '#1F9254', bg: '#EAF9EF' },
  IN_PROGRESS: { color: '#D48806', bg: '#FFF7E6' },
};

const columns = [
  {
    title: 'Activity',
    dataIndex: 'activity',
    key: 'activity',
    width: 100,
    render: (title: string) => (
      <div className="truncate" title={title}>
        {title}
      </div>
    ),
  },
  {
    title: 'Status',
    dataIndex: 'type',
    key: 'type',
    width: 100,
    align: 'center' as const,
    render: (type: string) => (
      <Tag
        className="!rounded-[5px] !p-[5px] !text-[12px] !leading-[12px] !font-normal !w-[90px] !inline-flex !items-center !justify-center !text-center"
        style={{
          color: statusConfig[type]?.color,
          background: statusConfig[type]?.bg,
          border: `0.5px solid ${statusConfig[type]?.color}`,
        }}
      >
        {type}
      </Tag>
    ),
  },
  {
    title: 'Points / Marks',
    dataIndex: 'points',
    key: 'points',
    width: 90,
    align: 'center' as const,
  },
  {
    title: 'Date Completed',
    dataIndex: 'date',
    key: 'date',
    align: 'center' as const,
    width: 100,
    render: (date: string) => (date ? dayjs(date).format('DD MMM YY') : '______'),
  },
];

function ActivitiesCompletedTable() {
  const router = useRouter();
  const { loginUserRole, loginUserData } = getLoginUser();
  const selectedStudentId = useStudentStore((state: any) => state.selectedStudentId);
  const setStatus = useStudentStore((state: any) => state.setStudentActivityStatus);
  const startDate = useStudentStore((state: any) => state.studentStatStartDate);
  const endDate = useStudentStore((state: any) => state.studentStatEndDate);

  const studentId = loginUserRole === 'STUDENT' ? loginUserData?.id : selectedStudentId;

  const { data, isLoading } = useQuery(
    ['get-activities-by-student-id', studentId, startDate, endDate],
    () => getActivitiesByStudentId({
        studentId,
        startDate,
        endDate,
        takeMin: true,
        status: 'COMPLETED',
      }),
    { enabled: !!studentId, keepPreviousData: true },
  );

  return (
    <div
      style={{ border: '1px solid #8E8E9333' }}
      className="flex flex-col bg-white rounded-[10px] py-4 px-2 h-full"
    >
      <div className="flex items-center gap-2 mb-3">
        <Image src="/assets/icons/activitiesTableIcon.svg" preview={false} height={20} />
        <h3 className="text-sm font-semibold text-gray-800">Activities Completed</h3>
      </div>

      {data?.activities.length === 0 ? (
        <div className="flex justify-center items-center py-10">
          <Empty description="No Activities found" />
        </div>
      ) : (
        <>
          <Table
            columns={columns}
            dataSource={data?.activities?.map((activity: any) => {
            const attempt = activity?.ActivityAttempts?.[0];
            const dateToShow = attempt?.completedAt ?? attempt?.updatedAt;
            const formatDate = dateToShow ? dayjs(dateToShow).format('ddd DD-MMM-YYYY') : '--';
            const formatTime = dateToShow ? dayjs(dateToShow).format('hh:mm A') : '--';

            return {
              id: activity?.id,
              key: activity?.id,
              activity: activity?.title,
              type: attempt?.status,
              points: attempt?.obtainedPoint || 0,
              date: `${formatDate} ${formatTime}`,
            };
          })}
            pagination={false}
            size="small"
            tableLayout="fixed"
            scroll={{ x: 390 }}
            className="activities-table student-stats-tables"
            loading={isLoading}
          />
          <div className="flex justify-center mt-auto pt-3">
            <Button
              onClick={() => {
            setStatus('COMPLETED');
            router.push('?tab=activities');
          }}
              style={{ border: '1px solid #86868633' }}
              className="bg-[#F9F8F8] text-[#029385] text-[12px] leading-[16px] font-medium rounded-[5px]"
            >
              View Full Progress
            </Button>
          </div>
        </>
      )}
    </div>
  );
}

export default ActivitiesCompletedTable;
