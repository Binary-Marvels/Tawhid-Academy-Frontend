import React, { useEffect, useState } from 'react';
import {
 Row, Col, Grid, message, Spin, DatePicker, Select, Button,
} from 'antd';
import { useInfiniteQuery, useQuery } from 'react-query';
import moment from 'moment-timezone';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import { getUserMe } from '../../services/viewProfile';
import { getTeacher } from '../../services/calender';
import { TeacherInterface } from '../Calender/CalenderHeader/CalenderHeader.Interface';
import useDebounce from '../../utils/debounce';
import { getTeacherProfile } from '../../services/teacherProfile';
import { useStore } from '../../store/store';
import useTeacherStore from '../../store/teacherStore';
import TeacherCard from './TeacherCard/TeacherCard';
import TeachersRating from './TeachersRating/TeachersRating';
import UpcomingSessions from './UpcomingSessions/UpcomingSessions';
import TeachersRatingCards from './TeachersRatingCards/TeachersRatingCards';
import AllClassesCards from './AllClassesCards/AllClassesCards';
import LmsFooter from '../Shared/LmsFooter/LmsFooter';
import AssignedStudents from './AssignedStudents/AssignedStudents';
import { getLoginUser } from '../../utils/loginUser';
import MonthlyAssessment from './MonthlyAssessment/MonthlyAssessment';
import AssessmentByCourse from './AssessmentByCourse/AssessmentByCourse';

dayjs.extend(utc);
dayjs.extend(timezone);

const { RangePicker } = DatePicker;
const { useBreakpoint } = Grid;

function TeacherProfile() {
  const screens = useBreakpoint();
  const { loginUserRole } = getLoginUser();
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const [search, setSearch] = useState<string>('');
  const [selectedTeacherUserId, setSelectedTeacherUserId] = useState<any>(null);
  const debouncedSearchTerm = useDebounce(search, 300);

  const setTeacherStats = useTeacherStore((state: any) => state?.setTeacherStats);
  const selectedTeacherId = useTeacherStore((state) => state.selectedTeacherId);
  const selectedTeacherName = useTeacherStore((state) => state.selectedTeacherName);
  const startDate = useTeacherStore((state) => state.startDate);
  const endDate = useTeacherStore((state) => state.endDate);
  const setSelectedTeacherId = useTeacherStore((state) => state.setSelectedTeacherId);
  const setSelectedTeacherName = useTeacherStore((state) => state.setSelectedTeacherName);
  const setStartDate = useTeacherStore((state) => state.setStartDate);
  const setEndDate = useTeacherStore((state) => state.setEndDate);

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

  const flattedData = data?.pages?.map((val) => val?.teachers)?.flat();

  const setTeacherName = (teacher: TeacherInterface) => {
    if (!teacher) return '';

    const firstName = teacher.Teacher?.firstName;
    const lastName = teacher.Teacher?.lastName;

    if (firstName && lastName) return `${firstName} ${lastName}`;
    if (firstName) return firstName;
    if (lastName) return lastName;

    return teacher.username || '';
  };

  useEffect(() => {
    if (getMe && getMe?.role === 'TEACHER') {
      setSelectedTeacherId(getMe?.id);
      setSelectedTeacherName(`${getMe?.Teacher?.firstName} ${getMe?.Teacher?.lastName}`);
      setSelectedTeacherUserId(getMe?.Teacher?.id);
    } else if (flattedData && flattedData.length > 0) {
      if (!selectedTeacherId) {
        setSelectedTeacherName(setTeacherName(flattedData[0]));
        setSelectedTeacherId(flattedData[0]?.id);
        setSelectedTeacherUserId(flattedData[0]?.Teacher?.id);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getMe, data]);

  // Convert dayjs dates to ISO strings for API
  const startDateISO = startDate ? dayjs(startDate).utc().toISOString() : null;
  const endDateISO = endDate ? dayjs(endDate).utc().toISOString() : null;

  const {
    data: getDataTeacher,
    isLoading,
    isRefetching,
  } = useQuery(
    ['getTeacherProfile', selectedTeacherId, startDateISO, endDateISO],
    () => getTeacherProfile({
        teacherId: selectedTeacherId,
        startDate: startDateISO,
        endDate: endDateISO,
        selectedTimezone: getMe?.role === 'TEACHER' ? 'Europe/London' : selectedTimezone,
      }),
    {
      onSuccess: (res) => {
        setTeacherStats({
          demo: res?.teacher?.slotsCount?.result?.DEMO?.COMPLETE || 0,
          coverUp: res?.teacher?.slotsCount?.result?.COVER_UP?.COMPLETE || 0,
          regular: res?.teacher?.slotsCount?.result?.REGULAR?.COMPLETE || 0,
          convertedDemo: res?.teacher?.slotsCount?.convertedDemos || 0,
          teacherWarning: res?.teacher?.Teacher?._count?.TeacherWarning || 0,
          activitiesCompleted: res?.teacher?.completedActivities || 0,
          unpaidSlots: res?.teacher?.Teacher?._count?.UnPaidSlot || 0,
          quizzes: res?.teacher?.slotsCount?.QUIZZES || 0,
        });
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      enabled: !!startDateISO && !!endDateISO && !!selectedTeacherId && !!selectedTimezone,
    },
  );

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
          ? `${item?.Teacher?.firstName} ${item?.Teacher?.lastName}`
          : item?.username,
      value: item?.id,
      teacherId: item?.Teacher?.id,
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
                  disabled={isLoading || isFetching}
                  onClick={(event) => handleLoadMoreOption(event)}
                  className="w-full"
                >
                  {isLoading || isFetching ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];

  const handleSearch = (value: string) => {
    setSearch(value);
  };

  const handleDateRange = (value: any) => {
    if (!value || !value[0] || !value[1]) return;

    const [sDate, eDate] = value;

    const tz = getMe?.role === 'TEACHER' ? 'Europe/London' : selectedTimezone;

    // Store as dayjs objects in the specified timezone
    const start = dayjs.tz(sDate.format('YYYY-MM-DD'), tz).startOf('day');
    const end = dayjs.tz(eDate.format('YYYY-MM-DD'), tz).endOf('day');

    setStartDate(start);
    setEndDate(end);
  };

  const utcStart = getDataTeacher?.teacher?.Teacher?.availableTimeStart;
  const utcEnd = getDataTeacher?.teacher?.Teacher?.availableTimeEnd;
  const localStart = utcStart
    ? moment
        .utc(utcStart, 'HH:mm')
        ?.tz(getDataTeacher?.teacher?.Teacher?.timezone.split('-')[0])
        ?.format('HH:mm')
    : '--';
  const localEnd = utcEnd
    ? moment
        .utc(utcEnd, 'HH:mm')
        ?.tz(getDataTeacher?.teacher?.Teacher?.timezone.split('-')[0])
        ?.format('HH:mm')
    : '--';

  // Initialize and handle timezone changes
  useEffect(() => {
    const tz = getMe?.role === 'TEACHER' ? 'Europe/London' : selectedTimezone;

    if (!startDate && !endDate) {
      const start = dayjs.tz(dayjs().format('YYYY-MM-01'), tz).startOf('day');
      const end = dayjs.tz(dayjs().endOf('month').format('YYYY-MM-DD'), tz).endOf('day');

      setStartDate(start);
      setEndDate(end);
    } else if (startDate && endDate) {
      const rawStart = dayjs(startDate).format('YYYY-MM-DD');
      const rawEnd = dayjs(endDate).format('YYYY-MM-DD');

      const start = dayjs.tz(rawStart, tz).startOf('day');
      const end = dayjs.tz(rawEnd, tz).endOf('day');

      setStartDate(start);
      setEndDate(end);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedTimezone]);

  return (
    <Spin spinning={isLoading || isRefetching}>
      <Row className="w-full bg-white px-2 py-3" gutter={[12, 0]}>
        <Col xxl={14} xl={14} lg={24} md={24} sm={24} xs={24}>
          <div className="flex justify-between items-center gap-2 pb-6 tablet:flex-col tablet:items-start tablet:gap-3">
            <h1 className="pl-2 text-[#2F2F2F] text-[24px] tablet:text-[20px] font-medium leading-[18px]">
              Dashboard
            </h1>
            <div className="flex items-center gap-3 tablet:flex-col tablet:items-stretch tablet:w-full">
              {getMe?.role !== 'TEACHER' && (
                <div className="mb-[6px] w-full max-w-[150px] tablet:max-w-full teacher_dashboard_filter">
                  <Select
                    placeholder="select the teacher"
                    style={{
                      width: '100%',
                      height: 25,
                    }}
                    allowClear={false}
                    showSearch
                    className="!text-black"
                    value={{ value: selectedTeacherId, label: selectedTeacherName }}
                    onSearch={(e: string) => handleSearch(e)}
                    filterOption={false}
                    maxTagCount={1}
                    loading={isLoading || isFetching}
                    onChange={(_: any, option: any) => {
                      setSelectedTeacherId(option?.value);
                      setSelectedTeacherUserId(option?.teacherId);
                      setSelectedTeacherName(option?.label ?? undefined);
                      setSearch('');
                    }}
                    // onChange={(e:any) => handleTeacher(e)}
                    options={teacherOptions}
                  />
                </div>
              )}
              {startDate && endDate && (
                <div className="w-full max-w-[290px] tablet:max-w-full">
                  <RangePicker
                    format="DD-MM-YYYY"
                    allowClear={false}
                    suffixIcon={false}
                    value={[startDate, endDate]}
                    onChange={handleDateRange}
                    style={{
                      width: '100%',
                      height: 30,
                      borderRadius: '10px',
                      border: '1px solid #8E8E93',
                    }}
                  />
                </div>
              )}
            </div>
          </div>
          <TeacherCard
            profileImage={getDataTeacher?.teacher?.File?.url}
            initial={getDataTeacher?.teacher?.Teacher?.firstName?.charAt(0)}
            name={`${getDataTeacher?.teacher?.Teacher?.firstName || '--'}
                 ${getDataTeacher?.teacher?.Teacher?.lastName || '--'}`}
            activeStudents={getDataTeacher?.teacher?.Teacher?.totalStudents || 0}
            startTime={localStart}
            endTime={localEnd}
            country={getDataTeacher?.teacher?.Teacher?.timezone || '--'}
            totalCompleted={getDataTeacher?.teacher?.slotsCount?.totalCompleted || 0}
            teacherNS={getDataTeacher?.teacher?.slotsCount?.totalTeacherNoShow || 0}
            studentNS={getDataTeacher?.teacher?.slotsCount?.totalStudentNoShow || 0}
            earning={getDataTeacher?.teacher?.Salary?.salary || 0}
            teacherUserId={getDataTeacher?.teacher?.Teacher?.userId || null}
          />
        </Col>
        <Col
          xxl={10}
          xl={10}
          lg={24}
          md={24}
          sm={24}
          xs={24}
          className={screens.xl ? 'mt-[12px]' : 'mt-5'}
        >
          <div className="h-[46px] flex justify-start items-center pl-1 pb-9 tablet:pb-4">
            <h2 className="text-[16px] !leading-4 tablet:text-[14px] tablet:!leading-[14px] font-medium">
              Teacher Rating
            </h2>
          </div>
          <TeachersRating selectedTeacher={selectedTeacherId} />
        </Col>
        <Col
          xxl={14}
          xl={14}
          lg={24}
          md={24}
          sm={24}
          xs={24}
          className="mt-5 minTabletlg:mb-[12px]"
        >
          <UpcomingSessions selectedTeacher={selectedTeacherId} role={getMe?.role} />
          {/* <AllStatus teacherId={selectedTeacher} /> */}
        </Col>
        <Col xxl={10} xl={10} lg={24} md={24} sm={24} xs={24} className="my-5">
          <div className="w-full flex justify-between items-center">
            <h2 className="pl-1 pb-4 text-[16px] !leading-4 tablet:text-[14px] tablet:!leading-[14px] font-medium">
              Student&apos;s Reviews
            </h2>
            <Button
              className="pb-4 !border-none text-[14px] !leading-[14px] tablet:text-[12px] tablet:!leading-[12px] font-medium !shadow-none text-gray-400"
              href={`/student-feedback?teacher=${loginUserRole === 'TEACHER' ? 'true' : `true&tId=${selectedTeacherId}&tName=${selectedTeacherName}`}`}
            >
              View All
            </Button>
          </div>
          <TeachersRatingCards selectedTeacher={selectedTeacherId} />
        </Col>
        <Col
          xxl={14}
          xl={14}
          lg={24}
          md={24}
          sm={24}
          xs={24}
          className="mt-5 minTabletlg:mb-[12px]"
        >
          <div className="w-full mb-3">
            <AllClassesCards
              userRole="TEACHER"
              selectedStartDate={startDateISO}
              selectedEndDate={endDateISO}
              selectedTeacher={selectedTeacherId}
              selectedTeacherId={selectedTeacherUserId}
              selectedTeacherName={selectedTeacherName}
            />
          </div>
        </Col>
        <Col xxl={10} xl={10} lg={24} md={24} sm={24} xs={24} className="my-5">
          <MonthlyAssessment
            teacherUserId={selectedTeacherId}
            teacherId={selectedTeacherUserId}
            teacherName={selectedTeacherName}
          />
        </Col>
        <Col xxl={24} xl={24} lg={24} md={24} sm={24} xs={24} className="mb-5">
          <AssessmentByCourse teacherUserId={selectedTeacherId} />
        </Col>
        <Col xxl={24} xl={24} lg={24} md={24} sm={24} xs={24}>
          <AssignedStudents selectedTeacher={selectedTeacherId} />
        </Col>
        <LmsFooter />
      </Row>
    </Spin>
  );
}

export default TeacherProfile;
