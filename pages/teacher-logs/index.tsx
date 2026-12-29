import React, { useEffect, useMemo, useState } from 'react';
import Head from 'next/head';
import moment from 'moment-timezone';
import dayjs from 'dayjs';
import { Button, DatePicker, Select } from 'antd';
import { useInfiniteQuery, useQuery } from 'react-query';
import { useRouter } from 'next/router';
import Layout from '../../components/Shared/Layout/Layout';
import AlertsTable from '../../components/TeacherProfile/AlertsTable/AlertsTable';
import WarningsTable from '../../components/TeacherProfile/WarningsTable/WarningsTable';
import { useStore } from '../../store/store';
import { getUserMe } from '../../services/viewProfile';
import { getTeacher } from '../../services/calender';
import useDebounce from '../../utils/debounce';
import { TeacherInterface } from '../../components/Calender/CalenderHeader/CalenderHeader.Interface';
import ActiveStudentsTable from '../../components/TeacherProfile/ActiveStudentsTable/ActiveStudentsTable';

const { RangePicker } = DatePicker;

function Index() {
  const router = useRouter();
  const {
    teacherId,
    startDate: qsStart,
    endDate: qsEnd,
    tName,
  }: { teacherId?: string; tName?: string; startDate?: any; endDate?: any } = router.query;

  const [startDate, setStartDate] = useState<any>();
  const [endDate, setEndDate] = useState<any>();
  const [selectedTeacher, setSelectedTeacher] = useState<null | number>();
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const [search, setSearch] = useState<string>('');
  const debouncedSearchTerm = useDebounce(search, 300);

  const { data: getMe } = useQuery(['getUser'], () => getUserMe());

  const {
 data, hasNextPage, fetchNextPage, isFetching,
} = useInfiniteQuery(
    ['getTeacher', debouncedSearchTerm],
    ({ pageParam = 0 }) => {
      if (['TEACHER'].includes(getMe?.role)) {
        return Promise.resolve({ pages: [], pageParams: [], nextPage: null });
      }
      return getTeacher({
        skip: pageParam,
        take: 10,
        search: debouncedSearchTerm,
        isIgnoreArchiveUser: true,
      });
    },
    {
      enabled: !!getMe && getMe?.role !== 'TEACHER',
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
    },
  );

  const flattedData = data?.pages?.map((val) => val?.teachers).flat();

  const handleLoadMoreOption = (event: any) => {
    event.stopPropagation();
    if (hasNextPage) {
      fetchNextPage();
    }
  };

  const teacherOptions = [
    ...(flattedData?.map((item: TeacherInterface) => ({
      key: item?.id,
      timezone: item?.Teacher?.timezone,
      label:
        item?.Teacher?.firstName && item?.Teacher?.lastName
          ? `${item.Teacher.firstName} ${item.Teacher.lastName}`
          : item?.username,
      value: item?.id,
      file: item?.File?.url,
    })) || []),
    ...(hasNextPage
      ? [
          {
            key: 'loadMore',
            label: (
              <div className="flex justify-start items-start w-full">
                <Button
                  type="link"
                  disabled={isFetching}
                  onClick={(event) => handleLoadMoreOption(event)}
                  className="w-full"
                >
                  {isFetching ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];

  const handleDateRange = (value: any) => {
    const start = moment(value[0].format()).tz(selectedTimezone).startOf('day').utc();
    const end = moment(value[1].format()).tz(selectedTimezone).endOf('day').utc();
    setStartDate(start && start.format());
    setEndDate(end && end.format());
  };

  const handleSearch = (value: string) => {
    setSearch(value);
  };

  const handleTeacher = (value?: number | null) => {
    if (value != null) {
      setSelectedTeacher(value);
      setSearch('');
    }
  };

  useEffect(() => {
    if (qsStart && qsEnd) {
      setStartDate(qsStart);
      setEndDate(qsEnd);
    }
  }, [qsStart, qsEnd]);

  useEffect(() => {
    if (selectedTimezone && !qsStart && !qsEnd) {
      const start = moment().tz(selectedTimezone).startOf('month').utc()
.format();
      const end = moment().tz(selectedTimezone).endOf('month').utc()
.format();
      setStartDate(start);
      setEndDate(end);
    }
  }, [selectedTimezone, qsStart, qsEnd]);

  useEffect(() => {
    // 1. If teacherId is provided in query, use that first (only when it changes,
    // not on every data refetch, otherwise it overrides manual selection made via search)
    if (teacherId) {
      setSelectedTeacher(Number(teacherId));
    }
  }, [teacherId]);

  useEffect(() => {
    if (teacherId) {
      return;
    }

    // 2. If logged-in user is TEACHER
    if (getMe && getMe?.role === 'TEACHER') {
      setSelectedTeacher(getMe?.id);
      return;
    }

    // 3. If we have flattedData, set the first one
    if (flattedData && flattedData?.length > 0 && !selectedTeacher) {
      setSelectedTeacher(flattedData[0]?.id);
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [teacherId, getMe, data]);

  const selectedTeacherOption = useMemo(() => {
    // Try to find the teacher in flattedData
    const teacher = flattedData?.find((t: TeacherInterface) => t?.id === selectedTeacher);

    if (teacher) {
      const hasFullName = teacher?.Teacher?.firstName && teacher?.Teacher?.lastName;
      return {
        value: selectedTeacher,
        label: hasFullName
          ? `${teacher.Teacher.firstName} ${teacher.Teacher.lastName}`
          : teacher.username,
      };
    }

    // If teacher not in flattedData, fallback to showing the ID as label
    if (selectedTeacher) {
      return { value: selectedTeacher, label: tName };
    }

    return undefined;
  }, [selectedTeacher, flattedData, tName]);

  return (
    <Layout>
      <Head>
        <title>{`Teacher Logs - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="flex justify-center items-center w-full flex-col bg-[#fff] p-[20px] gap-y-[10px]  rounded-[21px] mb-[20px]">
        <div className="flex justify-between items-center w-full gap-[20px] maxTabletlg:flex-col ">
          {startDate && endDate && (
            <div className="flex justify-start items-center w-full max-w-[400px] maxTabletlg:max-w-full teacher_profile_filter">
              <RangePicker
                format="DD-MM-YYYY"
                allowClear={false}
                suffixIcon={false}
                defaultValue={[dayjs(startDate), dayjs(endDate)]}
                style={{ width: '100%', height: 40 }}
                onChange={(e) => handleDateRange(e)}
              />
            </div>
          )}

          {getMe?.role !== 'TEACHER' && selectedTeacher && (
            <div className="flex justify-end items-center w-full max-w-[400px] maxTabletlg:max-w-full maxTabletlg:justify-start teacher_profile_filter">
              <Select
                placeholder="select the teacher"
                style={{ width: '100%', height: 40 }}
                allowClear={false}
                showSearch
                value={selectedTeacherOption}
                labelInValue
                onSearch={(e: string) => handleSearch(e)}
                filterOption={false}
                maxTagCount={1}
                loading={isFetching}
                onChange={(val) => handleTeacher(val.value)}
                options={teacherOptions}
              />
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-center items-center flex-col w-full gap-y-[20px]">
        <AlertsTable
          selectedTeacher={selectedTeacher}
          endDate={endDate}
          startDate={startDate}
          selectedTimezone={selectedTimezone}
        />
        <WarningsTable
          selectedTeacher={selectedTeacher}
          endDate={endDate}
          startDate={startDate}
          selectedTimezone={selectedTimezone}
        />
        <ActiveStudentsTable
          selectedTeacher={selectedTeacher}
          endDate={endDate}
          startDate={startDate}
          selectedTimezone={selectedTimezone}
        />
      </div>
    </Layout>
  );
}

export default Index;
