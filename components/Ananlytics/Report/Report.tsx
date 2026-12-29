/* eslint-disable max-len */
import {
 Button, DatePicker, Empty, Image, Select, Switch, Table, Tooltip, message,
} from 'antd';
import React, { useState } from 'react';
import { useInfiniteQuery, useQuery, useQueryClient } from 'react-query';
import dayjs from 'dayjs';
import { useRouter } from 'next/router';
import { CloudDownloadOutlined } from '@ant-design/icons';
import moment from 'moment-timezone';
import { getUserMe } from '../../../services/viewProfile';
import { downloadReport, getReport } from '../../../services/reports';
import { getTeacher } from '../../../services/calender';
import useDebounce from '../../../utils/debounce';
import useWindowSize from '../../../hooks/windowDimensions';
import { useStore } from '../../../store/store';
import { normalEndDateToUtc, normalStartDateToUtc } from '../../../utils/calender.utils';

const { RangePicker } = DatePicker;
type ColumnType = {
  title: string;
  dataIndex: string;
  key: string;
  align?: AlignType;
  width?: number;
  sorter?: any;
  sortDirections?: any;
  fixed?: any;
  className?: string;
};

type AlignType = 'left' | 'center' | 'right';

function Report() {
  const router = useRouter();
  const [startDate, setStartDate] = useState<any>(dayjs().startOf('day'));
  const [endDate, setEndDate] = useState<any>(dayjs().endOf('day'));
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const [pageSize, setPageSize] = useState<number>(20);
  const [take, setTake] = useState<number>(20);
  const [skip, setSkip] = useState<number>(0);
  const [orderBy, setOrderBy] = useState<string>('');
  const [order, setOrder] = useState<string>('');
  const [usersId, setUserId] = useState<any | null>(null);
  const [search, setSearch] = useState<string>('');
  const [isDownloadLoading, setIsDownloadLoading] = useState<boolean>(false);
  const [ignoreArchivedUsers, setIgnoreArchivedUsers] = useState<boolean>(true);
  const isWorkingHours = useStore((state: any) => state.isWorkingHours);
  const setIsWorkingHours = useStore((state: any) => state.setIsWorkingHours);
  const debounceSearchTerm = useDebounce(search, 300);
  const { width } = useWindowSize();
  const queryClient = useQueryClient();
  const [currentPage, setCurrentPage] = useState(1);

  const columns: ColumnType[] = [
    {
      title: 'Teacher',
      dataIndex: 'username',
      key: 'username',
      align: 'left',
      width: 220,
      fixed: 'left',
      sorter: () => 'username',
    },
    {
      title: 'Students',
      dataIndex: 'students',
      key: 'students',
      align: 'center',
      width: 140,
      sorter: () => 'students',
    },
    {
      title: 'Wage',
      dataIndex: 'wageRate',
      key: 'wageRate',
      align: 'center',
      width: 140,
      sorter: () => 'wageRate',
    },
    {
      title: 'Regular',
      dataIndex: 'regularCount',
      key: 'regularCount',
      align: 'center',
      width: 140,
      sorter: () => 'regularCount',
    },
    {
      title: 'Demo',
      dataIndex: 'demoCount',
      key: 'demoCount',
      align: 'center',
      width: 140,
      sorter: () => 'demoCount',
    },
    {
      title: 'Cover Up',
      dataIndex: 'coverUpCount',
      key: 'coverUpCount',
      align: 'center',
      sorter: () => 'coverUpCount',
      width: 140,
    },
    {
      title: 'Completed',
      dataIndex: 'slotsCompleted',
      key: 'slotsCompleted',
      align: 'center',
      width: 140,
      sorter: () => 'slotsCompleted',
    },
    {
      title: 'Time/hours',
      dataIndex: 'totalMinutesWorked',
      key: 'totalMinutesWorked',
      align: 'center',
      width: 150,
      sorter: () => 'totalMinutesWorked',
    },
    {
      title: 'Salary',
      dataIndex: 'salary',
      key: 'salary',
      align: 'center',
      sorter: () => 'salary',
      width: 140,
    },
  ];

  // Construct the query key
  const queryKey = [
    'get-all-logs',
    skip,
    pageSize,
    usersId,
    isWorkingHours,
    selectedTimezone,
    ignoreArchivedUsers,
    startDate,
    endDate,
    orderBy,
    order,
  ];

  // Check if the data is cached
  const isCached = queryClient.getQueryData(queryKey);

  const { data, isLoading, isRefetching } = useInfiniteQuery(
    queryKey,
    () =>
      // eslint-disable-next-line implicit-arrow-linebreak
      getReport({
        skip,
        take,
        orderBy,
        order,
        isWorkingHours,
        selectedTimezone,
        usersIds: usersId,
        isIgnoreArchiveUser: ignoreArchivedUsers,
        startDate: normalStartDateToUtc({
          date: moment(startDate?.format()).format('YYYY-MM-DD'),
          selectedTimezone,
        }),
        endDate: normalEndDateToUtc({
          date: moment(endDate?.format()).format('YYYY-MM-DD'),
          selectedTimezone,
        }),
      }),
    {
      enabled: !isCached && !!selectedTimezone,
      select: (res) => ({
        pages: res.pages
          .map((page) => page.user)
          .flat()
          ?.map((item: any, index: number) => ({
            key: `${item?.id}-${index}`,
            username: `${item?.firstNameLastName}`,
            salary: item?.salary,
            slotsCompleted: item?.slotsCompleted,
            totalMinutesWorked: item?.totalMinutesWorked,
            wageRate: item?.wageRate,
            demoCount: item?.demoCount,
            coverUpCount: item?.coverUpCount,
            regularCount: item?.regularCount,
            students: item?.students || '-',
            total: item?.total || '-',
            scheduled: item?.scheduled || '-',
          })), // Assuming you want to transform each page
        pageParams: res.pages[0].count, // Assuming count is part of the first page and you want to keep it at top level
      }),
      keepPreviousData: true,
      getNextPageParam: (lastPage) => lastPage.nextFrom,
      refetchOnWindowFocus: false,
    },
  );

  const { data: me } = useQuery(['getMe'], () => getUserMe(), {
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    keepPreviousData: true,
  });

  const {
    data: users,
    isLoading: isTeachersLoading,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery(
    ['getTeacher', debounceSearchTerm, ignoreArchivedUsers, router, me?.role],
    ({ pageParam = 0 }) => getTeacher({
        skip: pageParam,
        take: 10,
        search: debounceSearchTerm,
        isIgnoreArchiveUser: ignoreArchivedUsers,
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

  const flattedDataUser: any = users && users;

  const handleLoadMoreOption = (event: any) => {
    event.stopPropagation();
    if (hasNextPage) {
      fetchNextPage();
    }
  };

  const userOptions = [
    ...(flattedDataUser || []),
    // Hardcoded option
    ...(hasNextPage
      ? [
          {
            label: (
              <div className="flex justify-start items-start w-full">
                <Button
                  type="link"
                  onClick={(event) => handleLoadMoreOption(event)}
                  className="w-full"
                >
                  {isTeachersLoading ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];

  const uniqueOptions = userOptions
    && [...new Set(userOptions?.map((child: any) => child?.value))].map((value) => ({
      label: userOptions && userOptions.find((child: any) => child?.value === value)?.label,
      value,
    }));
  //
  const reports = data?.pages || [];
  const count: any = data?.pageParams;

  const handlePageination = (pageNumber: number, sizePage: number) => {
    setSkip(take * (pageNumber - 1));
    if (sizePage) {
      setTake(sizePage || 10);
      setPageSize(sizePage);
    } else {
      setTake(sizePage * pageNumber || 10);
    }
  };

  const handleSearch = (value: any) => {
    setSearch(value);
  };

  const handleTableChange = (pagination: any, filters: any, sorter: any) => {
    if (sorter?.order && sorter?.field) {
      setOrderBy(sorter?.field);
      setOrder(sorter?.order);
    }
  };
  const handleExport = async () => {
    setIsDownloadLoading(true);
    try {
      const response = await downloadReport({
        orderBy,
        order,
        isWorkingHours,
        selectedTimezone,
        usersIds: usersId,
        isIgnoreArchiveUser: ignoreArchivedUsers,
        startDate: normalStartDateToUtc({
          date: moment(startDate?.format()).format('YYYY-MM-DD'),
          selectedTimezone,
        }),
        endDate: normalEndDateToUtc({
          date: moment(endDate?.format()).format('YYYY-MM-DD'),
          selectedTimezone,
        }),
      });

      const url = window.URL.createObjectURL(new Blob([response]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'report.csv');

      document.body.appendChild(link);
      link.click();

      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
    } catch (error: any) {
      message?.error('Error downloading CSV:', error);
    } finally {
      setIsDownloadLoading(false);
    }
  };

  const ignoreArcUserHandler = (checked: boolean) => {
    setIgnoreArchivedUsers(checked);
  };

  const handleClick = () => {
    setIsWorkingHours(!isWorkingHours);
  };

  return (
    <div className="flex justify-center items-center flex-col w-full ReportTable">
      <div
        style={{ borderTopRightRadius: '21px', borderTopLeftRadius: '21px' }}
        className="flex justify-center items-center w-full pt-[20px] px-[30px] bg-white"
      >
        <div className="flex justify-start items-center w-full text-[16px] !text-text_color font-[700] mb-[20px] ">
          Salary Report
        </div>
        <div
          className={
            width >= 900
              ? 'flex justify-end items-center w-full  text-[36px] mb-[20px] pl-[20px] font-[700]'
              : 'flex justify-end flex-col items-center w-full  text-[36px] mb-[20px] pl-[20px] gap-y-[10px] font-[700]'
          }
        >
          <div className="flex justify-center items-center mx-1">
            <Tooltip title="Ignore archived users">
              <Switch
                checked={ignoreArchivedUsers}
                defaultChecked
                onChange={ignoreArcUserHandler}
              />
            </Tooltip>
          </div>
          <Tooltip title="Working Hours">
            <Button
              className="flex max-w-[150px] items-center h-[40px] rounded-0 px-5 mx-3 rounded-full font-medium  "
              type={isWorkingHours ? 'primary' : 'default'}
              onClick={handleClick}
            >
              Daily Report
            </Button>
          </Tooltip>
          <div
            style={{ border: '1px solid #d9d9d9' }}
            className={
              width >= 900
                ? 'flex justify-center items-center rounded-l-[8px] placeholder logSelector w-[250px] !bg-white logtable'
                : 'flex justify-end items-center logfilterResponsive placeholder w-full max-w-[250px] !bg-white logtable rounded-[10px]'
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
          <div
            className={
              width >= 900
                ? 'flex justify-center items-center  placeholder logUserSelector w-[200px] !bg-white logtable'
                : 'flex justify-end items-center logSelectorResponsive placeholder w-full max-w-[250px] !bg-white logtable rounded-[10px]'
            }
          >
            <Select
              placeholder={(
                <div className="flex">
                  <div className="flex justify-center items-center w-[30px] h-[30px] mt-1 ">
                    <Image
                      src="/assets/icons/user.svg"
                      alt="img"
                      width={30}
                      height={30}
                      preview={false}
                    />
                  </div>
                  &nbsp;
                  <div className=" !font-bold !text-[14px] text-text_color mt-2">User</div>
                </div>
              )}
              style={{ width: '100%', height: 40 }}
              allowClear
              showSearch
              onSearch={(e: string) => handleSearch(e)}
              mode="multiple"
              filterOption={false}
              maxTagCount={1}
              onChange={(e: any) => {
                setSkip(0);
                setTake(10);
                setCurrentPage(1);
                setUserId(e);
                setSearch('');
              }}
              options={uniqueOptions}
            />
          </div>
          {me?.role !== 'LMS_MANAGER' && (
            <div
              className={
                width >= 900
                  ? 'flex justify-center items-center  placeholder  before: w-fit !bg-white logtable h-[40px]'
                  : 'flex justify-end items-center logSelector placeholder w-full max-w-[250px] !bg-white logtable rounded-[10px] h-[40px]'
              }
            >
              <Button
                className={
                  width >= 900
                    ? 'flex justify-center items-center  placeholder font-bold CsvBtn !rounded-l-0  w-fit !bg-white  logtable h-[40px] !text-[#717d98]'
                    : 'flex justify-center font-bold items-center  ResponsiveCsvBtn placeholder w-full max-w-[250px] !bg-white logtable rounded-[10px] h-[40px] !text-[#717d98]'
                }
                onClick={handleExport}
                loading={isDownloadLoading}
              >
                <CloudDownloadOutlined className=" !bg-white  font-bold text-[24px] !text-[#717d98]" />
              </Button>
            </div>
          )}
        </div>
      </div>
      <Table
        // sticky
        className="ReportsTable"
        onChange={handleTableChange}
        dataSource={reports}
        columns={columns}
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
        scroll={{
          x: 'calc(1000px + 20%)',
          y: 'calc(100vh - 355px)',
        }}
        style={{ width: '100%' }}
        loading={isLoading || isRefetching}
        locale={{
          emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Reports Found" />,
        }}
        rowClassName={(record, index) => (index % 2 === 0 ? 'even-row' : 'odd-row')}
      />
    </div>
  );
}

export default Report;
