/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-restricted-syntax */
import React, { useEffect, useMemo, useState } from 'react';
import {
 Table, Tag, Empty, Tabs, DatePicker, Switch, Tooltip,
} from 'antd';
import { useInfiniteQuery } from 'react-query';
import dayjs from 'dayjs';
import timezone from 'dayjs/plugin/timezone';
import utc from 'dayjs/plugin/utc';
import { TabsProps } from 'antd/lib';
import { LeftOutlined } from '@ant-design/icons';
import { useRouter } from 'next/router';
import { getStudentNoShowSlots } from '../../services/studentNoshow';
import { useStore } from '../../store/store';
import { normalEndDateToUtc, normalStartDateToUtc } from '../../utils/calender.utils';
import TeacherSelect from '../Shared/TeacherSelect/TeacherSelect';
import useTeacherStore from '../../store/teacherStore';
import { DayjsType } from '../../store/teacherStore.interface';
import { getTeacherActivities } from '../../services/activity';

dayjs.extend(utc);
dayjs.extend(timezone);

const { RangePicker } = DatePicker;

function StudentNoShowTable() {
  const router = useRouter();

  const selectedTimezone = useStore((state: any) => state.selectedTimezone);

  const selectedTeacherId = useTeacherStore((state: any) => state.selectedTeacherId);

  const setSelectedTeacherId = useTeacherStore((state: any) => state.setSelectedTeacherId);

  const selectedTeacherName = useTeacherStore((state: any) => state.selectedTeacherName);

  const setSelectedTeacherName = useTeacherStore((state: any) => state.setSelectedTeacherName);

  const startDate = useTeacherStore((state: DayjsType) => state.startDate);

  const setStartDate = useTeacherStore((state: DayjsType) => state.setStartDate);

  const endDate = useTeacherStore((state: DayjsType) => state.endDate);

  const setEndDate = useTeacherStore((state: DayjsType) => state.setEndDate);

  const activeTab = useTeacherStore((state: any) => state.activeTab);

  const setActiveTab = useTeacherStore((state: any) => state.setActiveTab);

  const [pageSize, setPageSize] = useState<number>(20);
  const [take, setTake] = useState<number>(20);
  const [skip, setSkip] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [isWorkingHours, setIsWorkingHours] = useState<boolean>(false);

  const localData = localStorage.getItem('toheeda-academy') as any;
  const parsedDataUser = JSON.parse(localData);

  /**
   * IMPORTANT:
   *
   * We keep the actual selected calendar dates separate from
   * timezone conversion.
   *
   * Example:
   * 01-07-2026 -> 31-07-2026
   *
   * When timezone changes from Asia/Karachi to Europe/London,
   * the calendar dates must remain:
   *
   * 01-07-2026 -> 31-07-2026
   *
   * We only convert them to UTC when sending the API request.
   */

  /**
   * Initialize dates only when they don't already exist.
   *
   * We intentionally DO NOT update startDate/endDate whenever
   * selectedTimezone changes.
   *
   * This prevents the intermediate API request that was happening
   * with the old endDate.
   */
  useEffect(() => {
    if (!selectedTimezone) return;

    if (!startDate || !endDate) {
      const start = dayjs.tz(dayjs().format('YYYY-MM-01'), selectedTimezone).startOf('day');

      const end = dayjs
        .tz(dayjs().endOf('month').format('YYYY-MM-DD'), selectedTimezone)
        .endOf('day');

      setStartDate(start);
      setEndDate(end);
    }
  }, [selectedTimezone, startDate, endDate]);

  /**
   * Convert the stored calendar dates into the currently selected
   * timezone WITHOUT changing the calendar date itself.
   *
   * Example:
   *
   * Stored:
   * 01-07-2026
   *
   * Europe/London:
   * 2026-07-01 00:00:00 +01:00
   *
   * UTC sent to API:
   * 2026-06-30T23:00:00Z
   */
  const timezoneStartDate = useMemo(() => {
    if (!startDate || !selectedTimezone) return null;

    const calendarDate = startDate.format('YYYY-MM-DD');

    return dayjs.tz(calendarDate, selectedTimezone).startOf('day');
  }, [startDate, selectedTimezone]);

  const timezoneEndDate = useMemo(() => {
    if (!endDate || !selectedTimezone) return null;

    const calendarDate = endDate.format('YYYY-MM-DD');

    return dayjs.tz(calendarDate, selectedTimezone).endOf('day');
  }, [endDate, selectedTimezone]);

  /**
   * These are the actual dates that will be sent to the backend.
   *
   * We calculate them from the selected timezone and calendar dates.
   */
  const apiStartDate = useMemo(() => {
    if (!timezoneStartDate || !selectedTimezone) return null;

    return normalStartDateToUtc({
      date: timezoneStartDate.format('YYYY-MM-DD'),
      selectedTimezone,
    });
  }, [timezoneStartDate, selectedTimezone]);

  const apiEndDate = useMemo(() => {
    if (!timezoneEndDate || !selectedTimezone) return null;

    return normalEndDateToUtc({
      date: timezoneEndDate.format('YYYY-MM-DD'),
      selectedTimezone,
    });
  }, [timezoneEndDate, selectedTimezone]);

  const { data, isLoading, isRefetching } = useInfiniteQuery(
    [
      'student-no-show-slots',

      /**
       * IMPORTANT:
       * Use the timezone-normalized dates in the query key.
       *
       * This means when timezone changes, React Query gets the
       * correct date range immediately instead of first using
       * the old startDate/endDate and then getting updated values.
       */
      timezoneStartDate?.valueOf(),
      timezoneEndDate?.valueOf(),

      selectedTeacherId,
      skip,
      take,
      activeTab,
      isWorkingHours,
      selectedTimezone,
    ],

    () => (activeTab === 'ACTIVITIES'
        ? getTeacherActivities({
            startDate: apiStartDate,
            endDate: apiEndDate,
            teacherId: selectedTeacherId,
            skip,
            take,
          })
        : getStudentNoShowSlots({
            startDate: apiStartDate,
            endDate: apiEndDate,
            userId: selectedTeacherId,
            skip,
            take,
            isWorkingHours,
            selectedTimezone,
            isConverted: activeTab === 'DEMO_CONVERTED',
            status: activeTab === 'DEMO_CONVERTED' ? 'DEMO' : activeTab,
          })),

    {
      /**
       * Don't call the API until we have valid dates.
       */
      enabled: Boolean(
        selectedTimezone && timezoneStartDate && timezoneEndDate && apiStartDate && apiEndDate,
      ),

      select: (res: any) => (activeTab !== 'ACTIVITIES'
          ? {
              pages: res.pages
                .map((page: any) => page.slots)
                .flat()
                ?.map((item: any) => {
                  const student = item.User?.find((u: any) => u.role === 'STUDENT')?.Student;

                  const teacher = item.User?.find((u: any) => u.role === 'TEACHER')?.Teacher;

                  return {
                    key: item.id,

                    student: student ? `${student.firstName} ${student.lastName}` : 'N/A',

                    teacher: teacher ? `${teacher.firstName} ${teacher.lastName}` : 'N/A',

                    sessionTime: `${dayjs(item.addTimeStart).format(
                      'hh:mm A',
                    )} - ${dayjs(item.addTimeEnd).format('hh:mm A')}`,

                    date: dayjs(item?.addTimeStart).format('DD-MM-YYYY'),

                    timeZone: item?.timezone,
                    status: item?.status,
                    slotType: item?.slotType,
                  };
                }),

              pageParams: res.pages[0].count,
            }
          : {
              pages: res?.pages
                ?.map((page: any) => page?.activities)
                ?.flat()
                ?.map((activity: any) => ({
                  key: activity?.id,

                  points: activity?.point ? activity?.point : '0',

                  obtainedPoint: activity?.ActivityAttempts[0]?.obtainedPoint
                    ? activity?.ActivityAttempts[0]?.obtainedPoint
                    : '--',

                  status:
                    activity?.ActivityAttempts[0]?.status === 'ASSIGNED'
                      ? 'In Progress'
                      : 'Completed',

                  teacher: activity?.ActivityAttempts[0]?.Teacher
                    ? `${activity?.ActivityAttempts[0]?.Teacher?.firstName} ${activity?.ActivityAttempts[0]?.Teacher?.lastName}`
                    : '--',

                  student: activity?.ActivityAttempts[0]?.Student
                    ? `${activity?.ActivityAttempts[0]?.Student?.firstName} ${activity?.ActivityAttempts[0]?.Student?.lastName}`
                    : '--',
                })),

              pageParams: res?.pages[0].count,
            }),

      keepPreviousData: true,

      getNextPageParam: (lastPage: any) => lastPage?.nextFrom,

      refetchOnWindowFocus: false,
    },
  );

  const columns: any = [
    {
      title: 'Date',
      dataIndex: 'date',
      align: 'start',
      render: (name: string) => (
        <span
          style={{
            fontWeight: 500,
            color: '#1f2937',
            paddingLeft: '10px',
          }}
        >
          {name}
        </span>
      ),
    },
    {
      title: 'Session Time',
      dataIndex: 'sessionTime',
      align: 'center',
      render: (time: string) => (
        <Tag
          color="purple"
          style={{
            borderRadius: 8,
            padding: '6px 8px',
            fontWeight: 500,
            fontSize: '13px',
            border: 'none',
          }}
        >
          {time}
        </Tag>
      ),
    },
    {
      title: 'Time Zone',
      dataIndex: 'timeZone',
      align: 'center',
      render: (tz: string) => (
        <Tag
          color="orange"
          style={{
            borderRadius: 8,
            padding: '6px 14px',
            fontWeight: 500,
            fontSize: '13px',
            border: 'none',
          }}
        >
          {tz}
        </Tag>
      ),
    },
    {
      title: 'Student',
      dataIndex: 'student',
      align: 'center',
      render: (name: string) => (
        <span
          style={{
            fontWeight: 500,
            color: '#1f2937',
          }}
        >
          {name}
        </span>
      ),
    },
    {
      title: 'Teacher',
      dataIndex: 'teacher',
      align: 'center',
      render: (name: string) => (
        <span
          style={{
            fontWeight: 500,
            color: '#1f2937',
          }}
        >
          {name}
        </span>
      ),
    },
    {
      title: 'Slot Type',
      dataIndex: 'slotType',
      align: 'center',
      render: (name: string) => (
        <Tag
          color="blue"
          style={{
            borderRadius: 8,
            padding: '6px 8px',
            fontWeight: 500,
            fontSize: '12px',
            border: 'none',
          }}
        >
          {name?.replace(/_/g, ' ')}
        </Tag>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      align: 'center',
      render: (name: string) => (
        <Tag
          color="green"
          style={{
            borderRadius: 8,
            padding: '6px 8px',
            fontWeight: 500,
            fontSize: '12px',
            border: 'none',
          }}
        >
          {name?.replace(/_/g, ' ')}
        </Tag>
      ),
    },
  ];

  const activityColumns: any = [
    {
      title: 'Teacher',
      dataIndex: 'teacher',
      align: 'start',
      render: (name: string) => (
        <span
          style={{
            fontWeight: 500,
            color: '#1f2937',
          }}
        >
          {name}
        </span>
      ),
    },
    {
      title: 'Student',
      dataIndex: 'student',
      align: 'center',
      render: (name: string) => (
        <span
          style={{
            fontWeight: 500,
            color: '#1f2937',
          }}
        >
          {name}
        </span>
      ),
    },
    {
      title: 'Points',
      dataIndex: 'points',
      align: 'center',
    },
    {
      title: 'Obtained Point',
      dataIndex: 'obtainedPoint',
      align: 'center',
    },
    {
      title: 'Status',
      dataIndex: 'status',
      align: 'center',
    },
  ];

  const handlePageination = (pageNumber: number, sizePage: number) => {
    setSkip(take * (pageNumber - 1));

    if (sizePage) {
      setTake(sizePage || 10);
      setPageSize(sizePage);
    } else {
      setTake(sizePage * pageNumber || 10);
    }
  };

  const count: any = data?.pageParams;

  const items: TabsProps['items'] = [
    {
      key: 'STUDENT_NO_SHOW',
      label: 'Student no Show',
    },
    {
      key: 'TEACHER_NO_SHOW',
      label: 'Teacher no Show',
    },
    {
      key: 'COMPLETE',
      label: 'Completed',
    },
    {
      key: 'DEMO',
      label: 'Demo Completed',
    },
    {
      key: 'DEMO_CONVERTED',
      label: 'Demo Converted',
    },
    {
      key: 'ACTIVITIES',
      label: 'Activities',
    },
  ];

  const handleDateChange = (dates: any) => {
    if (!dates) return;

    const [sDate, eDate] = dates;

    /**
     * Store only the calendar date in the selected timezone.
     *
     * This prevents browser/local timezone conversion from
     * changing the selected day.
     */
    const start = dayjs.tz(sDate.format('YYYY-MM-DD'), selectedTimezone).startOf('day');

    const end = dayjs.tz(eDate.format('YYYY-MM-DD'), selectedTimezone).endOf('day');

    setStartDate(start);
    setEndDate(end);

    /**
     * Reset pagination when changing date range.
     *
     * This is the same behavior expected from a new search range
     * and does not affect any other functionality.
     */
    setSkip(0);
    setCurrentPage(1);
  };

  return (
    <div className="w-full summaryTable reportsTable bg-white rounded-2xl shadow-sm p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <div className="flex justify-start items-center gap-1">
            <span>
              <LeftOutlined
                className="text-primary_color !text-[16px] cursor-pointer"
                onClick={() => router.back()}
              />
            </span>

            <h1
              className="text-xl"
              style={{
                fontWeight: 600,
                color: '#111827',
              }}
            >
              Sessions
            </h1>
          </div>

          <div className="text-gray-500 text-sm mt-1">
            Overview of
            {' '}
            {activeTab === 'STUDENT_NO_SHOW'
              ? 'missed student'
              : activeTab === 'TEACHER_NO_SHOW'
                ? 'missed teacher'
                : 'completed'}
            {' '}
            sessions
          </div>
        </div>

        <div className="flex justify-center items-center gap-2">
          <Tooltip title="Working Hours">
            <Switch onChange={(e) => setIsWorkingHours(e)} />
          </Tooltip>

          {parsedDataUser?.User?.role !== 'TEACHER' && (
            <TeacherSelect
              teacherId={selectedTeacherId}
              setTeacherId={setSelectedTeacherId}
              teacherName={selectedTeacherName}
              setTeacherName={setSelectedTeacherName}
            />
          )}

          <RangePicker
            value={
              timezoneStartDate && timezoneEndDate
                ? [timezoneStartDate, timezoneEndDate]
                : undefined
            }
            allowClear={false}
            format="DD-MM-YYYY"
            style={{
              width: '100%',
              height: 30,
              borderRadius: '10px',
              border: '1px solid #8E8E93',
            }}
            onChange={handleDateChange}
            suffixIcon={false}
          />
        </div>
      </div>

      <Tabs activeKey={activeTab} onChange={(e: any) => setActiveTab(e)} items={items} />

      <Table
        columns={activeTab !== 'ACTIVITIES' ? columns : activityColumns}
        dataSource={data?.pages || []}
        loading={isLoading || isRefetching}
        pagination={{
          pageSize,
          current: currentPage,
          total: count,
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
          showTitle: true,
          showSizeChanger: true,
          onChange: (pageNumber: any, sizePage: any) => {
            setCurrentPage(pageNumber);
            handlePageination(pageNumber, sizePage);
          },
        }}
        locale={{
          emptyText: (
            <Empty
              description={
                activeTab === 'STUDENT_NO_SHOW'
                  ? 'No Student No-Show Slot Found'
                  : activeTab === 'TEACHER_NO_SHOW'
                    ? 'No Teacher No-Show Slot Found'
                    : activeTab === 'COMPLETE'
                      ? 'No Completed Slot Found'
                      : activeTab === 'DEMO'
                        ? 'No Demo Completed Slot Found'
                        : activeTab !== 'ACTIVITIES'
                          ? 'No Activity Data Found'
                          : 'No Demo Converted Slot Found'
              }
            />
          ),
        }}
        rowClassName={(_, index) => (index % 2 === 0 ? 'even-row' : 'odd-row')}
        scroll={{
          x: '1000px',
          y: 'calc(100vh - 340px)',
        }}
        style={
          {
            '--row-padding': '20px 16px',
          } as React.CSSProperties
        }
      />
    </div>
  );
}

export default StudentNoShowTable;
