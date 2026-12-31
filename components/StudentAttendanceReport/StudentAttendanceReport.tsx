import React, { useEffect, useMemo, useState } from 'react';
import {
 DatePicker, Empty, Select, Spin, message,
} from 'antd';
import dayjs from 'dayjs';
import { useInfiniteQuery, useQuery } from 'react-query';
import { CheckCircleOutlined } from '@ant-design/icons';
import TeacherSelect from '../Shared/TeacherSelect/TeacherSelect';
import AttendanceStatsCards from './AttendanceStatsCards';
import AttendanceTable from './AttendanceTable';
import { AttendanceStatus, ClassType } from './attendanceReport.interface';
import { getAttendance } from '../../services/slot.utils';
import { getUserMe } from '../../services/viewProfile';
import useStudentStore from '../../store/studentStore';
import StudentSelect from '../StudentDashboard/StudentSelect';
import { getLoginUser } from '../../utils/loginUser';

const { RangePicker } = DatePicker;

type DayjsType = ReturnType<typeof dayjs>;

const FILTER_CLASS = 'w-full bg-white border-solid border-[1px] border-[#8E8E93] rounded-[4.5px] h-[30px]';

const CLASS_TYPE_OPTIONS: ClassType[] = ['COVER_UP', 'DEMO', 'REGULAR'];

const STATUS_OPTIONS: AttendanceStatus[] = ['PRESENT', 'ABSENT', 'LATE'];

interface AttendanceRecord {
  id: number;
  date: string;
  start: string;
  end: string;
  timezone?: string;
  status: string | null;
  slotStatus?: string;
  lateMinutes?: number;
  classType?: unknown;
  duration?: number;
  topic?: unknown;
  lesson?: unknown;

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

const getDisplayText = (value: unknown): string => {
  if (value === null || value === undefined) {
    return '-';
  }

  if (typeof value === 'string' || typeof value === 'number') {
    return String(value);
  }

  if (typeof value === 'object') {
    const obj = value as {
      id?: string | number;
      title?: string;
      name?: string;
      label?: string;
      value?: string;
    };

    return obj.title || obj.name || obj.label || obj.value || '-';
  }

  return '-';
};

const getAttendanceStatus = (
  item: AttendanceRecord,
): AttendanceStatus | 'PENDING' | 'RESHEDULED' | '-' => {
  // Teacher didn't show up
  if (item.slotStatus === 'TEACHER_NO_SHOW') {
    return 'RESHEDULED';
  }

  // Student didn't show up
  if (item.slotStatus === 'STUDENT_NO_SHOW') {
    return 'ABSENT';
  }

  // Class has not happened yet
  if (item.slotStatus === 'SCHEDULED') {
    return 'PENDING';
  }

  // Class completed/incomplete but student was late
  if (
    (item.slotStatus === 'COMPLETE' || item.slotStatus === 'INCOMPLETE')
    && Number(item.lateMinutes || 0) > 0
  ) {
    return 'LATE';
  }

  // Class completed/incomplete and student attended
  if (item.slotStatus === 'COMPLETE' || item.slotStatus === 'INCOMPLETE') {
    return 'PRESENT';
  }

  return '-';
};

export default function StudentAttendanceReport() {
  const { loginUserRole, loginUserData } = getLoginUser();
  const selectedStudentId = useStudentStore((state: any) => state.selectedStudentId);
  const [teacherId, setTeacherId] = useState<number | null>(null);
  const [teacherName, setTeacherName] = useState<string>('');
  const [status, setStatus] = useState<AttendanceStatus | undefined>(undefined);
  const [classType, setClassType] = useState<ClassType | undefined>(undefined);
  const [dateRange, setDateRange] = useState<[DayjsType, DayjsType]>([
    dayjs().startOf('month'),
    dayjs().endOf('month'),
  ]);

  const [page, setPage] = useState<number>(1);

  const TAKE = 10;

  const startDate = useMemo(() => dateRange[0].startOf('day').toISOString(), [dateRange]);
  const endDate = useMemo(() => dateRange[1].endOf('day').toISOString(), [dateRange]);

  const studentId = loginUserRole === 'STUDENT' ? loginUserData?.id : selectedStudentId;

  const {
 data, isLoading, isFetching, isFetchingNextPage, isError, fetchNextPage,
} = useInfiniteQuery<AttendanceApiResponse>(
      ['student-attendance-report', studentId, teacherId, status, classType, startDate, endDate],
      async ({ pageParam = 0 }) => {
        const response = await getAttendance({
          startDate,
          endDate,
          ...(teacherId ? { teacherId } : {}),
          ...(studentId ? { studentId } : {}),
          ...(status ? { status } : {}),
          ...(classType ? { classType } : {}),
          take: TAKE,
          skip: pageParam,
        });

        return response;
      },
      {
        getNextPageParam: (lastPage, allPages) => {
          const total = Number(lastPage?.count || 0);

          const loadedRecords = allPages.reduce(
            (totalRecords, currentPage) => totalRecords + (currentPage?.attendance?.length || 0),
            0,
          );

          if (loadedRecords >= total) {
            return undefined;
          }

          return loadedRecords;
        },
        refetchOnWindowFocus: false,
        onError: (error: any) => {
          message.error(error?.response?.data?.message || 'Unable to load attendance report');
        },
      },
    );

  /**
   * IMPORTANT:
   *
   * Do NOT flatMap all pages here.
   *
   * We only display the page selected by the user.
   */
  const currentPageAttendance = useMemo(() => {
    if (!data?.pages?.length) {
      return [];
    }

    return data.pages[page - 1]?.attendance || [];
  }, [data, page]);

  /* Convert API response into table rows. */
  const tableData = useMemo(
    () => currentPageAttendance.map((item) => {
        const attendanceStatus = getAttendanceStatus(item);

        const { teacher } = item;

        const teacherFullName = [teacher?.firstName, teacher?.lastName].filter(Boolean).join(' ')
          || teacher?.username
          || '-';

        const topic = getDisplayText(item.topic || item.lesson);

        const time = item.start && item.end
            ? `${dayjs(item.start).format('hh:mm A')} - ${dayjs(item.end).format('hh:mm A')}`
            : '-';

        let remark = '-';

        if (attendanceStatus === 'PRESENT') {
          remark = '';
        }

        if (attendanceStatus === 'ABSENT') {
          remark = 'No Show';
        }

        if (attendanceStatus === 'LATE') {
          remark = item.lateMinutes ? `${item.lateMinutes} minutes late` : 'Late';
        }

        if (attendanceStatus === 'RESHEDULED') {
          remark = 'Class Rescheduled';
        }

        if (attendanceStatus === 'PENDING') {
          remark = 'Class Scheduled';
        }

        return {
          key: item.id,

          date: item.date ? dayjs(item.date).format('DD MMM YY') : '-',

          day: item.date ? dayjs(item.date).format('dddd') : '-',

          time,

          topic,

          classType: getDisplayText(item.classType),

          teacherName: teacherFullName,

          status: attendanceStatus,

          remark,

          original: item,
        };
      }),
    [currentPageAttendance],
  );

  /**
   * Reset to page 1 whenever a filter changes.
   */
  useEffect(() => {
    setPage(1);
  }, [selectedStudentId, teacherId, status, classType, startDate, endDate]);

  /**
   * Handle Ant Design pagination.
   *
   * useInfiniteQuery does not automatically understand
   * Ant Design's page number.
   *
   * So when the user clicks page 2/3/etc.,
   * we fetch the missing page first.
   */
  const handlePageChange = async (newPage: number) => {
    // Going backwards.
    if (newPage < page) {
      setPage(newPage);
      return;
    }

    // Page is already loaded.
    if (data?.pages?.[newPage - 1]) {
      setPage(newPage);
      return;
    }

    /**
     * Fetch pages until the requested page exists.
     * Recursively avoids `await` within a loop.
     */
    const fetchUntilPageExists = async (latestResult: any = null): Promise<any> => {
      if (latestResult?.data?.pages?.[newPage - 1]) {
        return latestResult;
      }

      if (!latestResult) {
        return fetchUntilPageExists(await fetchNextPage());
      }

      if (!latestResult.hasNextPage) {
        return null;
      }

      return fetchUntilPageExists(await fetchNextPage());
    };

    /**
     * Use the newly fetched page.
     */
    const latestResult = await fetchUntilPageExists();

    if (latestResult?.data?.pages?.[newPage - 1]) {
      setPage(newPage);
    }
  };

  const { data: me } = useQuery(['getMe'], () => getUserMe(), {
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    keepPreviousData: true,
  });

  /**
   * Loading state.
   */
  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <Spin size="large" />
      </div>
    );
  }

  /**
   * Error state.
   */
  if (isError) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <Empty description="Unable to load attendance report" />
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col overflow-x-hidden bg-white pb-8">
      {/* Header + Filters */}

      <div className="flex flex-wrap items-center justify-between gap-x-[20px] gap-y-[10px] px-[10px] py-2">
        <span
          className="shrink-0 whitespace-nowrap font-roboto text-[24px] font-medium leading-[18px] mobilelg:text-[20px] mobilelg:leading-[16px]"
          style={{ color: '#2F2F2F' }}
        >
          Attendance Report
        </span>

        {/* Filters: wraps under the title when there isn't enough room, then wraps row by row */}
        <div className="flex min-w-0 flex-wrap items-center gap-[15px]">
          {/* Student */}
          {me?.role === 'ADMIN' && (
            <div className="w-[160px] max-w-full">
              <StudentSelect
                isActive
                isCloseable
                className="h-[30px] w-full rounded-[4.5px] border-[#8E8E93]"
              />
            </div>
          )}

          {/* Teacher */}
          <div className="w-[160px] max-w-full">
            <TeacherSelect
              teacherId={teacherId}
              setTeacherId={setTeacherId}
              teacherName={teacherName}
              setTeacherName={setTeacherName}
              className="h-[30px] w-full rounded-[4.5px] border-[#8E8E93]"
              autoSelectFirst={false}
            />
          </div>

          {/* Status */}
          <div className="w-[160px] max-w-full">
            <Select
              placeholder="Select Status"
              allowClear
              className={`${FILTER_CLASS} !w-full`}
              value={status}
              onChange={(value) => {
                setStatus(value as AttendanceStatus | undefined);
                setPage(1);
              }}
              options={STATUS_OPTIONS.map((value) => ({
                value,
                label: value.replaceAll('_', ' '),
              }))}
            />
          </div>

          {/* Class Type */}
          <div className="w-[160px] max-w-full">
            <Select
              placeholder="Select Class Type"
              allowClear
              className={`${FILTER_CLASS} !w-full`}
              value={classType}
              onChange={(value) => {
                setClassType(value as ClassType | undefined);
                setPage(1);
              }}
              options={CLASS_TYPE_OPTIONS.map((value) => ({
                value,
                label: value.replaceAll('_', ' '),
              }))}
            />
          </div>

          {/* Date */}
          <div className="w-[260px] max-w-full">
            <RangePicker
              value={dateRange}
              allowClear={false}
              format="DD MMM YYYY"
              className="w-full"
              style={{
                height: 30,
                borderRadius: '4.5px',
                border: '1px solid #868686',
              }}
              onChange={(dates) => {
                if (dates && dates[0] && dates[1]) {
                  setDateRange([dates[0], dates[1]]);
                  setPage(1);
                }
              }}
            />
          </div>
        </div>
      </div>

      <div className="flex w-full flex-col items-start gap-[15px] bg-white px-[10px]">
        {/* Stats */}

        <div className="w-full pt-[10px]">
          <AttendanceStatsCards
            studentId={studentId}
            teacherId={teacherId}
            status={status}
            classType={classType}
            startDate={startDate}
            endDate={endDate}
          />
        </div>

        {/* Attendance Table */}

        <div className="w-full">
          {tableData.length === 0 ? (
            <div className="flex items-center justify-center py-10">
              <Empty description="No attendance records found" />
            </div>
          ) : (
            <AttendanceTable
              data={tableData}
              loading={isLoading || isFetching || isFetchingNextPage}
              total={data?.pages?.[0]?.count || 0}
              currentPage={page}
              onPageChange={handlePageChange}
            />
          )}
        </div>
      </div>

      {/* Attendance Message */}

      <div className="mt-auto w-full px-[10px] pt-[15px]">
        <div
          className="flex w-full items-center gap-3 rounded-[10px] pb-[27px] pl-[20px] pr-[20px] pt-[29px]"
          style={{
            background: 'rgba(241, 171, 22, 0.05)',
            border: '1px solid rgba(134, 134, 134, 0.2)',
          }}
        >
          <div
            className="flex flex-shrink-0 items-center justify-center rounded-full"
            style={{
              width: 80,
              height: 80,
              background: 'rgba(241, 171, 22, 0.1)',
            }}
          >
            <CheckCircleOutlined
              style={{
                color: '#F1AB16',
                fontSize: 28,
              }}
            />
          </div>

          <div className="flex flex-col gap-1">
            <span
              className="font-roboto text-[22px] font-medium leading-[20px]"
              style={{
                color: '#F1AB16',
              }}
            >
              Attendance directly impacts your learning progress.
            </span>

            <span
              className="font-roboto text-[18px] font-normal leading-[22px] opacity-90"
              style={{
                color: '#F1AB16',
              }}
            >
              Try to attend all classes on time to achieve the best results
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
