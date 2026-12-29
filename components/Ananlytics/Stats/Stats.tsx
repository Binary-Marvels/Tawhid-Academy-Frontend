/* eslint-disable array-callback-return */
/* eslint-disable react/react-in-jsx-scope */
/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable max-len */
import {
 Button, DatePicker, Image, Select, Switch, Tooltip, message,
} from 'antd';
import { useInfiniteQuery, useQuery, useQueryClient } from 'react-query';
import dayjs from 'dayjs';
import { useState } from 'react';
import { useRouter } from 'next/router';
import { CloudDownloadOutlined } from '@ant-design/icons';
import moment from 'moment-timezone';
import { getUserMe } from '../../../services/viewProfile';
import { downloadStats, getStats } from '../../../services/reports';
import useWindowSize from '../../../hooks/windowDimensions';
import useDebounce from '../../../utils/debounce';
import { getTeacher } from '../../../services/calender';
import { useStore } from '../../../store/store';
import TeacherStatsTable from './StatsTable';
import { normalEndDateToUtc, normalStartDateToUtc } from '../../../utils/calender.utils';

const { RangePicker } = DatePicker;

function Stats() {
  const router = useRouter();
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const [skipStats, setSkipStats] = useState<number>(0);
  const [orderBy] = useState<string>('');
  const [order] = useState<string>('');
  const [usersId, setUserId] = useState<any | null>(null);
  const [search, setSearch] = useState<string>('');
  const [startDate, setStartDate] = useState<any>(dayjs()?.startOf('day'));
  const [endDate, setEndDate] = useState<any>(dayjs()?.endOf('day'));
  const debounceSearchTerm = useDebounce(search, 300);
  const [isDownloadLoading, setIsDownloadLoading] = useState<boolean>(false);
  const [ignoreArchivedUsers, setIgnoreArchivedUsers] = useState<boolean>(true);
  const isWorkingHours = useStore((state: any) => state.isWorkingHours);
  const setIsWorkingHours = useStore((state: any) => state.setIsWorkingHours);
  const [currentPage, setCurrentPage] = useState(1);
  const { width } = useWindowSize();
  const queryClient = useQueryClient();

  // Construct the query key
  const queryKey = [
    'get-all-stats',
    selectedTimezone,
    skipStats,
    usersId,
    isWorkingHours,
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
      getStats({
        selectedTimezone,
        skip: skipStats,
        take: 1,
        orderBy,
        order,
        usersIds: usersId,
        isWorkingHours,
        isIgnoreArchiveUser: ignoreArchivedUsers,
        startDate: normalStartDateToUtc({
          date: moment(startDate?.format()).format('YYYY-MM-DD'),
          selectedTimezone,
        }),
        endDate: normalEndDateToUtc({
          date: moment(endDate?.format()).format('YYYY-MM-DD'),
          selectedTimezone,
        }),
        // startDate: startDate && dayjs(startDate)?.startOf('day')?.toISOString(),
        // endDate: endDate && dayjs(endDate)?.endOf('day')?.toISOString(),
      }),
    {
      select: (res: any) => ({
        pages: res?.pages[0]?.teachersStats?.map((teacher: any) => ({
          teacher: `${teacher?.Teacher?.firstName} ${teacher?.Teacher?.lastName}`,
          stats: teacher?.stats?.map((stats: any) => {
            if (stats?.sessionType?.includes('_ON_LEAVE')) {
              stats.sessionType = stats.sessionType.replaceAll('_', ' ');
            } else if (stats?.sessionType?.includes('COVER_UP')) {
              stats.sessionType = stats.sessionType.replaceAll('_', ' ');
            }
            return stats;
          }),
        })),
        pageParams: res?.pages[0]?.count,
      }),
      enabled: !isCached && !!selectedTimezone,
      keepPreviousData: true,
      getNextPageParam: (lastPage) => lastPage.nextFrom,
      refetchOnWindowFocus: false,
    },
  );

  const handleExport = async () => {
    setIsDownloadLoading(true);
    try {
      const response = await downloadStats({
        usersIds: usersId,
        startDate: startDate && dayjs(startDate)?.startOf('day')?.toISOString(),
        endDate: endDate && dayjs(endDate)?.endOf('day')?.toISOString(),
        selectedTimezone,
      });

      // // Create a link element
      const url = window.URL.createObjectURL(new Blob([response]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'teachers-stats.csv');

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

  const { data: me } = useQuery(['getMe'], () => getUserMe(), {
    refetchOnWindowFocus: false,
    refetchOnMount: false,
    refetchOnReconnect: false,
    keepPreviousData: true,
  });

  const handlePageination = (pageNumber: any) => {
    setSkipStats(1 * (pageNumber - 1));
  };

  const {
    data: users,
    isLoading: isTeachersLoading,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery(
    ['getTeacher', debounceSearchTerm, router, ignoreArchivedUsers, me?.role],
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

  const handleSearch = (value: any) => {
    setSearch(value);
  };

  const ignoreArcUserHandler = (checked: boolean) => {
    setIgnoreArchivedUsers(checked);
  };

  const handleClick = () => {
    setIsWorkingHours(!isWorkingHours);
  };

  // const handleTableChange = (pagination: any, filters: any, sorter: any) => {
  //   if (sorter?.order && sorter?.field) {
  //     setOrderBy(sorter?.field);
  //     setOrder(sorter?.order);
  //   }
  // };

  return (
    <div className="flex justify-center items-center flex-col w-full summaryTable">
      <div
        style={{ borderTopRightRadius: '21px', borderTopLeftRadius: '21px' }}
        className="flex justify-center items-center w-full pt-[20px] px-[30px] bg-white"
      >
        <div className="flex justify-start items-center w-full text-[16px] !text-text_color font-[700] mb-[20px] ">
          Stats Report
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
              className="flex max-w-[150px] items-center h-[40px] rounded-0 px-5 mx-3 rounded-full font-medium"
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
                  <div className="flex justify-center items-center w-[30px] h-[30px] mt-1">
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
                setSkipStats(0);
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

      <TeacherStatsTable
        loading={isLoading || isRefetching}
        handlePageination={handlePageination}
        teachersStats={data?.pages}
        count={data?.pageParams}
        currentPage={currentPage}
        setCurrentPage={setCurrentPage}
      />
    </div>
  );
}

export default Stats;
