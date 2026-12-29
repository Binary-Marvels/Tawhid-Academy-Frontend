/* eslint-disable max-len */
import {
  Table,
  Empty,
  Image,
  // DatePicker,
  Select,
  DatePicker,
  // Tooltip,
  // Switch,
  Button,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import dayjs from 'dayjs';
import moment from 'moment-timezone';
import { useStore } from '../../../store/store';
import useDebounce from '../../../utils/debounce';
import useWindowSize from '../../../hooks/windowDimensions';

import { normalEndDateToUtc, normalStartDateToUtc } from '../../../utils/calender.utils';
import { getTeacher } from '../../../services/calender';
import { getPerformanceReport } from '../../../services/reports';

// const { RangePicker } = DatePicker;
type ColumnType = {
  title: string;
  dataIndex: string;
  key: string;
  align?: AlignType;
  width?: number;
  sorter?: any;
  sortDirections?: any;
  fixed?: any;
};

const { RangePicker } = DatePicker;

type AlignType = 'left' | 'center' | 'right';

function PerformanceReport() {
  const { width } = useWindowSize();
  const [teacherId, setTeacherId] = useState<any | null>(null);
  // const [ignoreArchivedUsers, setIgnoreArchivedUsers] = useState<boolean>(true);
  const [startDate, setStartDate] = useState<any>(dayjs()?.startOf('day'));
  const [search, setSearch] = useState<string>('');
  // const isWorkingHours = useStore((state: any) => state.isWorkingHours);
  // const setIsWorkingHours = useStore((state: any) => state.setIsWorkingHours);
  const debounceSearchTerm = useDebounce(search, 300);
  const [endDate, setEndDate] = useState<any>(dayjs()?.endOf('day'));
  const { selectedTimezone }: any = useStore();
  // const [pageSize, setPageSize] = useState<number>(10);
  // const [take, setTake] = useState<number>(10);
  // const [skip, setSkip] = useState<number>(0);
  const [isTeacherIdSet, setIsTeacherIdSet] = useState(false);

  const {
    data: teacherData,
    isLoading: isTeachersLoading,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery(
    [
      'getTeacher',
      debounceSearchTerm,
      //  ignoreArchivedUsers
    ],
    ({ pageParam = 0 }) => getTeacher({
        skip: pageParam,
        take: 10,
        search: debounceSearchTerm,
        // isIgnoreArchiveUser: ignoreArchivedUsers,
      }),
    {
      select: (res: any) => {
        const flattedDataUser = res.pages.map((user: any) => user.teachers).flat();
        return (
          flattedDataUser?.map((item: any) => ({
            label: `${item?.Teacher?.firstName} ${item?.Teacher?.lastName} (${item?.username})`,
            value: item?.id,
          })) || []
        );
      },
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
    },
  );

  const queryKey = [
    'get-performance-report',
    startDate,
    endDate,
    selectedTimezone,
    teacherId,
    // ignoreArchivedUsers,
    // isWorkingHours,
    // skip,
    // take,
  ];

  const { data, isLoading, isRefetching } = useInfiniteQuery(
    queryKey,
    () =>
      // eslint-disable-next-line implicit-arrow-linebreak
      getPerformanceReport({
        selectedTimezone,
        startDate: normalStartDateToUtc({
          date: moment(startDate?.format()).format('YYYY-MM-DD'),
          selectedTimezone,
        }),
        endDate: normalEndDateToUtc({
          date: moment(endDate?.format()).format('YYYY-MM-DD'),
          selectedTimezone,
        }),
        teacherId,
        // ignoreArchivedUsers,
        // isWorkingHours,
        // skip,
        // take,
      }),
    {
      select: (res: any) => ({
        pages: res?.pages[0]?.result?.map((item: any) => ({
          key: item?.detail?.id,
          teacherName: `${item?.detail?.Teacher?.firstName} ${item?.detail?.Teacher?.lastName}`,
          studentName: `${item?.detail?.Student?.firstName} ${item?.detail?.Student?.lastName}`,
          course: item?.detail?.Slot?.Course?.title,
          start: moment(item?.detail?.Slot?.addTimeStart).tz(selectedTimezone).format('YYYY-MM-DD'),
          quit: item?.detail?.quitDate
            ? moment(item?.detail?.quitDate).tz(selectedTimezone).format('YYYY-MM-DD')
            : '-',
          transferTo: item?.detail?.TransferTo
            ? `${item?.detail?.TransferTo?.firstName} ${item?.detail?.TransferTo?.lastName}`
            : '-',
          reason: item?.detail?.reason ? item?.detail?.reason : '-',
        })),
        pageParams: res?.pages[0]?.count,
      }),
      enabled: !!teacherId,
      staleTime: Infinity,
      keepPreviousData: true,
      getNextPageParam: (lastPage) => lastPage.nextFrom,
    },
  );

  const columns: ColumnType[] = [
    {
      title: 'Teacher Name',
      dataIndex: 'teacherName',
      key: 'teacherName',
      align: 'left',
      fixed: 'left',
    },
    {
      title: 'Student Name',
      dataIndex: 'studentName',
      key: 'studentName',
      align: 'left',
    },
    {
      title: 'Course',
      dataIndex: 'course',
      key: 'course',
      align: 'left',
    },
    {
      title: 'Start',
      dataIndex: 'start',
      key: 'start',
      align: 'center',
    },
    {
      title: 'Quit',
      dataIndex: 'quit',
      key: 'quit',
      align: 'center',
    },
    {
      title: 'Transfer to',
      dataIndex: 'transferTo',
      key: 'transferTo',
      align: 'center',
    },
    {
      title: 'Reason',
      dataIndex: 'reason',
      key: 'reason',
      align: 'center',
      fixed: 'right',
    },
  ];
  const reports = data?.pages;

  const flattedDataUser: any = teacherData && teacherData;
  const handleLoadMoreOption = (event: any) => {
    event.stopPropagation();
    if (hasNextPage) {
      fetchNextPage();
    }
  };

  const teacherOptions = [
    ...(flattedDataUser || []),
    ...(hasNextPage
      ? [
          {
            label: (
              <div className="flex justify-start items-start w-full">
                <Button
                  type="link"
                  onClick={(event: any) => handleLoadMoreOption(event)}
                  className="w-full"
                >
                  {isTeachersLoading ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            ),
            // value: 'loadMore',
          },
        ]
      : []),
  ];
  const allTeacherOptions = teacherOptions
    && [...new Set(teacherOptions?.map((child: any) => child?.value))].map((value) => ({
      label: teacherOptions && teacherOptions.find((child: any) => child?.value === value)?.label,
      value,
    }));
  useEffect(() => {
    if (!isTeacherIdSet && allTeacherOptions.length > 0) {
      setTeacherId(allTeacherOptions[0]?.value);
      setIsTeacherIdSet(true);
    }
  }, [allTeacherOptions, isTeacherIdSet]);

  const handleSearch = (value: any) => {
    setSearch(value);
  };

  return (
    <div className="ReportsTable flex justify-center items-center flex-col w-full ReportTable">
      <div
        style={{ borderTopRightRadius: '21px', borderTopLeftRadius: '21px' }}
        className="flex justify-center items-center w-full pt-[20px] px-[30px] bg-white"
      >
        <div className="flex justify-start items-center w-full text-[16px] !text-text_color font-[700] mb-[20px] ">
          Performance Report
        </div>
        <div
          className={
            width >= 900
              ? 'flex justify-end items-center w-full  text-[36px] mb-[20px]  font-[700]'
              : 'flex justify-end flex-col items-center w-full  text-[36px] mb-[20px]  gap-y-[10px] font-[700]'
          }
        >
          <div
            style={{ border: '1px solid #d9d9d9' }}
            className={
              width >= 900
                ? 'flex justify-center items-center rounded-l-[8px] placeholder logSelector w-[250px] !bg-white logtable'
                : 'flex justify-center items-center logfilterResponsive placeholder w-full max-w-[250px] !bg-white logtable rounded-[10px]'
            }
          >
            <div>
              <div className="flex justify-start items-center w-full pb-[2px] ">
                <div className="flex justify-center items-center w-[30px]  h-[30px] ">
                  <Image
                    src="/assets/icons/date.svg"
                    alt="img"
                    preview={false}
                    width="100%"
                    height="100%"
                  />
                </div>
              </div>
            </div>
            <RangePicker
              defaultValue={[startDate, endDate]}
              allowClear={false}
              format="DD-MM-YYYY"
              style={{
                width: '100%',
                height: 38,
                border: 'none',
                background: 'transparent',
                borderRadius: width >= 900 ? '0px' : '10px',
              }}
              onChange={(e) => {
                setStartDate(e && e[0]);
                setEndDate(e && e[1]);
              }}
              suffixIcon={false}
            />
          </div>

          {teacherId && (
            <div
              className={
                width >= 900
                  ? 'flex justify-center items-center rounded-l-[8px] placeholder logSelector w-[250px] !bg-white logtable'
                  : 'flex justify-end items-center logSelectorResponsive placeholder w-full max-w-[250px] !bg-white logtable  rounded-[10px]'
              }
            >
              <Select
                placeholder={(
                  <div className="flex">
                    <div className="flex justify-center !rounded-r-[0px] items-center w-[30px] h-[30px] ">
                      <Image
                        src="/assets/icons/user.svg"
                        alt="img"
                        width={30}
                        height={30}
                        preview={false}
                      />
                    </div>
                    &nbsp;
                    <div className=" !font-bold !text-[14px] text-text_color mt-[5px]">
                      Teachers
                    </div>
                  </div>
                )}
                style={{ width: '100%', height: 40 }}
                allowClear={false}
                showSearch
                onSearch={(e: string) => handleSearch(e)}
                // mode="multiple"
                filterOption={false}
                maxTagCount={1}
                onChange={(e: any) => {
                  setTeacherId(e);
                  setSearch('');
                }}
                options={allTeacherOptions}
                defaultValue={teacherId && teacherId}
              />
            </div>
          )}
          {/* <div
            className={
              width >= 900
                ? 'flex justify-center items-center logSelector logtable placeholder  w-[250px] !bg-white logtable'
                : 'flex justify-end items-center logSelectorResponsive placeholder w-full max-w-[250px] !bg-white logtable rounded-[10px]'
            }
          >
            <Select
              placeholder={(
                <div className="flex">
                  <div className="flex justify-center items-center w-[30px] h-[30px] ">
                    <Image
                      src="/assets/icons/user.svg"
                      alt="img"
                      width={30}
                      height={30}
                      preview={false}
                    />
                  </div>
                  &nbsp;
                  <div className=" !font-bold !text-[14px] text-text_color mt-[5px]">
                    Students
                  </div>
                </div>
              )}
              style={{ width: '100%', height: 40 }}
              allowClear
              showSearch
              // onSearch={(e: string) => handleSearch(e)}
              mode="multiple"
              filterOption={false}
              maxTagCount={1}
              // onChange={(e: any) => {
              //   setUserId(e);
              //   setSearch('');
              // }}
              options={studentOptions}
            />
          </div> */}
        </div>
      </div>

      <Table
        sticky
        // onChange={handleTableChange}
        dataSource={reports}
        className=""
        columns={columns}
        loading={isLoading || isRefetching}
        // pagination={{
        //   pageSize,
        //   total: count,
        //   showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
        //   showTitle: true,
        //   showSizeChanger: true,
        //   onChange: (pageNumber: any, sizePage: any) => {
        //     handlePageination(pageNumber, sizePage);
        //   },
        // }}
        scroll={{
          x: 'calc(1000px + 20%)',
          y: 'calc(100vh - 355px)',
        }}
        style={{ width: '100%' }}
        locale={{
          emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Reports Found" />,
        }}
        rowClassName={(record, index) => (index % 2 === 0 ? 'even-row' : 'odd-row')}
      />
    </div>
  );
}

export default PerformanceReport;
