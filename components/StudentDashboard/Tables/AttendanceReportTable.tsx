import React, { useMemo } from 'react';
import {
 Button, Empty, Image, Spin, Table, Tag,
} from 'antd';
import { useRouter } from 'next/router';
import dayjs from 'dayjs';
import { useInfiniteQuery } from 'react-query';
import { getAttendance } from '../../../services/slot.utils';
import useStudentStore from '../../../store/studentStore';
import statusColors from '../../../utils/slotStatusColors';
import { getLoginUser } from '../../../utils/loginUser';

const statusConfig: Record<string, { color: string; bg: string }> = {
  Present: {
    color: '#1F9254',
    bg: '#EAF9EF',
  },

  Absent: {
    color: '#F5222D',
    bg: '#FFF1F0',
  },

  Late: {
    color: '#D48806',
    bg: '#FFF7E6',
  },

  Pending: {
    color: '#595959',
    bg: '#F5F5F5',
  },

  'Teacher No Show': {
    color: '#722ED1',
    bg: '#F9F0FF',
  },
};

interface AttendanceRecord {
  id: number;
  date: string;
  start: string;
  time: string;
  end: string;
  timezone?: string;
  status: string | null;
  slotStatus?: string;
  lateMinutes?: number;
  classType?: string;
  duration?: number;
  student?: {
    id: number;
    username?: string;
    email?: string;
    firstName?: string;
    lastName?: string;
  } | null;
  teacher?: {
    id: number;
    username?: string;
    email?: string;
    firstName?: string;
    lastName?: string;
  } | null;
}

interface AttendanceApiResponse {
  attendance: AttendanceRecord[];
  count: number;
  nextFrom: number | false;
  summary?: {
    totalClasses: number;
    attendedClasses: number;
    absentClasses: number;
    lateClasses: number;
  };
}

const getAttendanceStatus = (item: AttendanceRecord): string => {
  if (item.slotStatus === 'TEACHER_NO_SHOW') {
    return 'Resheduled';
  }
  if (item.slotStatus === 'STUDENT_NO_SHOW') {
    return 'Absent';
  }
  if (item.slotStatus === 'SCHEDULED') {
    return 'Pending';
  }
  if (
    (item.slotStatus === 'COMPLETE' || item.slotStatus === 'INCOMPLETE')
    && Number(item.lateMinutes || 0) > 0
  ) {
    return 'Late';
  }
  if (item.slotStatus === 'COMPLETE' || item.slotStatus === 'INCOMPLETE') {
    return 'Present';
  }
  return '-';
};

const columns = [
  {
    title: 'Date Completed',
    dataIndex: 'date',
    key: 'date',
    width: 85,
  },
  {
    title: 'Day',
    dataIndex: 'day',
    key: 'day',
    width: 42,
  },
  {
    title: 'Time',
    dataIndex: 'time',
    key: 'time',
    width: 80,
    align: 'center' as const,
  },
  {
    title: 'Class Status',
    dataIndex: 'classType',
    key: 'classType',
    width: 120,
    align: 'center' as const,
    render: (classType: string) => {
      const { borderColor, statusBackgroundColor } = (statusColors as any)[classType];

      return (
        <Tag
          className="!rounded-[5px] !p-[5px] !text-[12px] !leading-[12px] !font-normal !w-[120px] !inline-flex !items-center !justify-center !text-center"
          style={{
            color: borderColor,
            background: statusBackgroundColor,
            border: `0.5px solid ${borderColor}`,
          }}
        >
          {classType.replaceAll('_', ' ')}
        </Tag>
      );
    },
  },
  {
    title: 'Att. Status',
    dataIndex: 'status',
    key: 'status',
    width: 80,
    align: 'center' as const,

    render: (status: string) => {
      const config = statusConfig[status];

      if (!config) {
        return '-';
      }

      return (
        <Tag
          className="!rounded-[5px] !p-[5px] !text-[12px] !leading-[12px] !font-normal !w-[70px] !inline-flex !items-center !justify-center !text-center"
          style={{
            color: config.color,
            background: config.bg,
            border: `0.5px solid ${config.color}`,
          }}
        >
          {status}
        </Tag>
      );
    },
  },
];

function AttendanceReportTable() {
  const router = useRouter();
  const { loginUserRole, loginUserData } = getLoginUser();
  const selectedStudentId = useStudentStore((state: any) => state.selectedStudentId);
  const startDate = useStudentStore((state: any) => state.studentStatStartDate);
  const endDate = useStudentStore((state: any) => state.studentStatEndDate);

  const studentId = loginUserRole === 'STUDENT' ? loginUserData?.id : selectedStudentId;

  const { data, isLoading, isError } = useInfiniteQuery<AttendanceApiResponse>(
    ['attendance', studentId, startDate, endDate],
    ({ pageParam = 0 }) => getAttendance({
        startDate,
        endDate,
        ...(studentId ? { studentId } : {}),
        take: 12,
        skip: Number(pageParam),
      }),
    {
      getNextPageParam: (lastPage) => {
        if (lastPage.nextFrom === false) {
          return undefined;
        }

        return lastPage.nextFrom;
      },
    },
  );

  const attendance = useMemo(
    () => data?.pages.flatMap((page) => page.attendance || []) || [],
    [data],
  );

  const tableData = useMemo(
    () => attendance.map((item) => {
        const status = getAttendanceStatus(item);

        return {
          key: item.id,
          date: item.date ? dayjs(item.date).format('DD MMM YY') : '-',
          day: item.date ? dayjs(item.date).format('ddd') : '-',
          time: item.date ? dayjs(item.date).format('hh:mm A') : '-',
          classType: item.slotStatus || '-',
          status,
          original: item,
        };
      }),
    [attendance],
  );

  if (isLoading) {
    return (
      <div
        style={{
          border: '1px solid #8E8E9333',
        }}
        className="flex flex-col bg-white rounded-[10px] py-4 px-2 h-full"
      >
        <div className="flex items-center gap-2 mb-3">
          <Image src="/assets/icons/attendanceIcon.svg" preview={false} height={20} />

          <h3 className="text-sm font-semibold text-gray-800">Attendance Report</h3>
        </div>

        <div className="flex justify-center items-center py-10">
          <Spin />
        </div>
      </div>
    );
  }

  if (isError) {
    return (
      <div
        style={{
          border: '1px solid #8E8E9333',
        }}
        className="flex flex-col bg-white rounded-[10px] py-4 px-2 h-full"
      >
        <div className="flex items-center gap-2 mb-3">
          <Image src="/assets/icons/attendanceIcon.svg" preview={false} height={20} />

          <h3 className="text-sm font-semibold text-gray-800">Attendance Report</h3>
        </div>

        <div className="flex justify-center items-center py-10">
          <Empty description="Unable to load attendance" />
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        border: '1px solid #8E8E9333',
      }}
      className="flex flex-col bg-white rounded-[10px] py-4 px-2 h-full"
    >
      <div className="flex items-center gap-2 mb-3">
        <Image src="/assets/icons/attendanceIcon.svg" preview={false} height={20} />

        <h3 className="text-sm font-semibold text-gray-800">Attendance Report</h3>
      </div>

      {tableData.length === 0 ? (
        <div className="flex justify-center items-center py-10">
          <Empty description="No attendance records found" />
        </div>
      ) : (
        <>
          <Table
            columns={columns}
            dataSource={tableData}
            pagination={false}
            size="small"
            tableLayout="fixed"
            scroll={{ x: 434 }}
            className="attendance-table student-stats-tables"
          />
          <div className="flex justify-center mt-auto pt-3">
            <Button
              onClick={() => router.push('/student-profile/attendance-report')}
              style={{
            border: '1px solid #86868633',
          }}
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

export default AttendanceReportTable;
