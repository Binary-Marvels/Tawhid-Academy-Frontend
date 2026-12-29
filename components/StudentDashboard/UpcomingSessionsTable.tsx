import React from 'react';
import { Table, Tag, Empty } from 'antd';
import dayjs from 'dayjs';
import { HEADER_CELL_STYLE, CELL_STYLE } from '../../utils/tableCellStyles';
import { useStore } from '../../store/store';

interface UpcomingSessionsTableProps {
  upcomingSlots?: any[];
  loading?: boolean;
}

function formatStatusLabel(status?: string) {
  if (!status) return '-';
  const lower = status.toLowerCase().replaceAll('_', ' ');
  return lower.charAt(0).toUpperCase() + lower.slice(1);
}

function UpcomingSessionsTable({ upcomingSlots, loading }: UpcomingSessionsTableProps) {
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const currentComputerTimezone = useStore((state: any) => state.currentComputerTimezone);
  const effectiveTimezone = selectedTimezone || currentComputerTimezone;

  const rows = (upcomingSlots ?? []).map((item: any) => {
    const isDemo = item?.slot === 'DEMO';
    const isMushaf = !!item?.mushafCourse;
    const teacher = item?.TeacherProfile?.Teacher;
    const progress = item?.MushafProgress;
    // mushaf: "Mushaf - Surah Al-Fatihah" (where the student is reading)
    const mushafTopic = [
      item?.mushafCourse?.title,
      progress?.currentChapter && `Surah ${progress.currentChapter}`,
    ].filter(Boolean).join(' - ');

    return {
      key: item?.slotId,
      date: item?.slotStartTime ? dayjs(item.slotStartTime).tz(effectiveTimezone).format('DD MMM YY') : '',
      day: item?.day?.slice(0, 3),
      time: item?.time,
      topic: (isDemo && item?.demoCourse?.title)
        || (isMushaf && mushafTopic)
        || item?.Lesson?.title,
      teacherName: [teacher?.firstName, teacher?.lastName].filter(Boolean).join(' ')
        || item?.teacher,
      status: item?.status,
    };
  });

  const columns = [
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      onHeaderCell: () => ({ style: HEADER_CELL_STYLE }),
      onCell: () => ({ style: CELL_STYLE }),
    },
    {
      title: 'Day',
      dataIndex: 'day',
      key: 'day',
      align: 'center' as const,
      onHeaderCell: () => ({ style: HEADER_CELL_STYLE }),
      onCell: () => ({ style: CELL_STYLE }),
    },
    {
      title: 'Time',
      dataIndex: 'time',
      key: 'time',
      align: 'center' as const,
      onHeaderCell: () => ({ style: HEADER_CELL_STYLE }),
      onCell: () => ({ style: CELL_STYLE }),
    },
    {
      title: 'Topic / Lesson',
      dataIndex: 'topic',
      key: 'topic',
      align: 'center' as const,
      onHeaderCell: () => ({ style: HEADER_CELL_STYLE }),
      onCell: () => ({ style: CELL_STYLE }),
      render: (topic: string) => (
        <div className="truncate" title={topic}>{topic}</div>
      ),
    },
    {
      title: 'Teacher Name',
      dataIndex: 'teacherName',
      key: 'teacherName',
      align: 'center' as const,
      onHeaderCell: () => ({ style: HEADER_CELL_STYLE }),
      onCell: () => ({ style: CELL_STYLE }),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      align: 'center' as const,
      onHeaderCell: () => ({ style: HEADER_CELL_STYLE }),
      onCell: () => ({ style: CELL_STYLE }),
      render: (status: string) => (
        <Tag
          className="!rounded-[5px] !text-[14px] !font-normal !m-0"
          style={{
            color: '#0296E5',
            background: 'rgba(2, 150, 229, 0.1)',
            border: '0.5px solid #0296E5',
          }}
        >
          {formatStatusLabel(status)}
        </Tag>
      ),
    },
  ];

  return (
    <div className="flex flex-col gap-[15px] w-full bg-white rounded-[10px] p-[15px]" style={{ border: '1px solid #8E8E9333' }}>
      <span className="font-roboto font-medium text-[16px] leading-[16px] text-black">Upcoming Sessions</span>

      <Table
        columns={columns}
        dataSource={rows}
        loading={loading}
        pagination={false}
        size="small"
        scroll={{ x: 720 }}
        locale={{ emptyText: <Empty description="No upcoming sessions" /> }}
      />
    </div>
  );
}

UpcomingSessionsTable.defaultProps = { upcomingSlots: [], loading: false };

export default UpcomingSessionsTable;
