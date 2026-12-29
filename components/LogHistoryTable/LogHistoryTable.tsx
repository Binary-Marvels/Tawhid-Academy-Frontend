import {
 Button, DatePicker, Empty, Image, Select, Table,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { InteractionOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { getLogs, getPerformsActionsUsers } from '../../services/logs';
import useDebounce from '../../utils/debounce';
import useWindowSize from '../../hooks/windowDimensions';
import StudentFilter from './StudentFilter';

const { RangePicker } = DatePicker;
type ColumnType = {
  title: string;
  dataIndex: string;
  key: string;
  align?: AlignType;
  width?: number;
  render?: any;
};

type AlignType = 'left' | 'center' | 'right';

function LogHistoryTable() {
  const [pageSize, setPageSize] = useState<number>(10);
  const [take, setTake] = useState<number>(10);
  const [skip, setSkip] = useState<number>(0);
  const [actions, setActions] = useState<any | null>(null);
  const [usersId, setUserId] = useState<any | null>(null);
  const [search, setSearch] = useState<string>('');
  const [startDate, setStartDate] = useState<any>(dayjs()?.startOf('day'));
  const [endDate, setEndDate] = useState<any>(dayjs()?.endOf('day'));
  const [student, setStudent] = useState<{
    id: number;
    name: string;
    username: string;
  } | null>(null);
  const debounceSearchTerm = useDebounce(search, 300);
  const { width } = useWindowSize();
  const [currentPage, setCurrentPage] = useState(1);

  const getBgColor = (role: string) => {
    switch (role) {
      case 'ADMIN':
        return 'bg-[#AF52DE]';
      case 'SCHEDULER':
        return 'bg-[#00C7BE]';
      case 'MAIN_SCHEDULER':
        return 'bg-[#FF9500]';
      case 'HR':
        return 'bg-[#FF6633]';
      case 'AGENT':
        return 'bg-[#029385]';
      default:
        return 'bg-gray-400';
    }
  };

  const columns: ColumnType[] = [
    {
      title: 'Date',
      dataIndex: 'createdDate',
      key: 'createdDate',
      align: 'center',
      width: 200,
    },
    {
      title: 'User',
      dataIndex: 'username',
      key: 'username',
      align: 'center',
      width: 200,
    },
    {
      title: 'Role',
      dataIndex: 'role',
      key: 'role',
      align: 'center',
      width: 150,
      render: (text: any) => (
        <span
          className={`px-[10px] py-[6px] inline-block !w-[93px] !h-[27px] text-white text-[12px] font-[700] rounded-[4.5px] ${getBgColor(
            text,
          )}`}
        >
          {text}
        </span>
      ),
    },
    {
      title: 'Action',
      dataIndex: 'action',
      key: 'action',
      align: 'center',
      width: 200,
    },
    {
      title: 'Description',
      dataIndex: 'description',
      key: 'description',
      align: 'left',
      width: 350,
    },
  ];

  // Construct the query key
  const queryKey = ['get-all-logs', skip, pageSize, actions, usersId, startDate, endDate, student?.id];

  const { data, isLoading, isRefetching } = useInfiniteQuery(
    queryKey,
    () =>
      // eslint-disable-next-line implicit-arrow-linebreak
      getLogs({
        skip,
        take,
        actions,
        usersIds: usersId,
        studentId: student?.id,
        startDate: startDate && dayjs(startDate)?.startOf('day')?.toISOString(),
        endDate: endDate && dayjs(endDate)?.endOf('day')?.toISOString(),
      }),
    {
      keepPreviousData: true,
      getNextPageParam: (lastPage) => lastPage.nextFrom,
    },
  );

  const {
    data: users,
    hasNextPage,
    isFetching,
    fetchNextPage,
  } = useInfiniteQuery(
    ['get-all-usersActionsPerforms', debounceSearchTerm],
    ({ pageParam = 0 }) => getPerformsActionsUsers({
        debounceSearchTerm,
        take: 10,
        skip: pageParam,
      }),
    {
      keepPreviousData: true,
      getNextPageParam: (lastPage) => lastPage.nextFrom,
    },
  );
  const flattedDataUser = users?.pages.map((val) => val?.users).flat();

  const handleLoadMoreOption = (event: any) => {
    event.stopPropagation();
    if (hasNextPage) {
      fetchNextPage();
    }
  };
useEffect(() => {
  setSkip(0);
  setTake(10);
  setCurrentPage(1);
}, [student]);
  const userOptions = [
    ...(flattedDataUser?.map((item: any) => {
      let role: string | null = null;
      if (item?.role === 'STUDENT') {
        role = 'Student';
      } else if (item?.role === 'AGENT') {
        role = 'Agent';
      } else if (item?.role === 'TEACHER') {
        role = 'Teacher';
      } else if (item?.role === 'HR') {
        role = 'Hr';
      } else if (item?.role === 'SCHEDULER') {
        role = 'Scheduler';
      } else if (item?.role === 'MAIN_SCHEDULER') {
        role = 'MainScheduler';
      } else if (item?.role === 'ADMIN') {
        role = 'Admin';
      } else {
        role = item?.role;
      }
      const userData = role ? item?.[role] : undefined;
      return {
        label: `${userData?.firstName} ${userData?.lastName} (${item?.username})`,
        value: item?.id,
      };
    }) || []),
    // Hardcoded option
    ...(hasNextPage
      ? [
          {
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
useEffect(() => {
  setSkip(0);
  setTake(10);
  setCurrentPage(1);
}, [student]);
  const uniqueOptions = userOptions
    && [...new Set(userOptions?.map((child: any) => child?.value))].map((value) => ({
      label: userOptions && userOptions?.find((child: any) => child?.value === value)?.label,
      value,
    }));

  const flattedData = data?.pages?.map((val) => val?.logs)?.flat();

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
  const isTableEmpty = !flattedData || flattedData?.length === 0;

  return (
    <div className="flex justify-center items-center flex-col w-full mb-[30px]">
      <div
        style={{ borderTopRightRadius: '21px', borderTopLeftRadius: '21px' }}
        className="flex justify-center items-center w-full pt-[20px] px-[20px] maxTabletlg:flex-col bg-white"
      >
        <div className="flex justify-start items-center shrink-0 maxTabletlg:w-full !text-text_color font-[600] text-[25px] mb-[20px]">
          Logs
        </div>
        <div className="flex justify-end items-center flex-1 min-w-0 maxTabletlg:w-full text-[36px] mb-[20px] pl-[20px] font-[700] maxTabletlg:!pl-0 maxTabletlg:flex-wrap maxTabletlg:gap-[8px] selectorHeight">
          <div className="flex justify-center items-center placeholder logfilter logtable w-[200px] maxTabletlg:!w-[calc(50%-4px)]">
            <Select
              placeholder={(
                <div className="flex">
                  <div className="flex justify-center items-center w-[30px]  h-[30px] ">
                    <InteractionOutlined className=" text-[20px] font-extrabold pr-[10px]" />
                  </div>
                  &nbsp;
                  <div className=" !font-bold !text-[14px] text-text_color mt-[5px]">Actions</div>
                </div>
              )}
              allowClear
              mode="multiple"
              maxTagCount={1}
              showSearch
              style={{ width: '100%', height: 40 }}
              onChange={(e: any) => setActions(e)}
              options={[
                { value: 'USER_CREATED', label: ' USER CREATED' },
                { value: 'USER_UPDATED', label: '  USER UPDATED' },
                { value: 'USER_DELETED', label: '  USER DELETED' },
                { value: 'DOC_DELETED', label: '  DOC DELETED' },
                { value: 'DOC_ADDED', label: '  DOC ADDED' },
                { value: 'PASSWORD_UPDATED', label: '  PASSWORD UPDATED' },
                { value: 'DP_UPDATED', label: '  DP UPDATED' },
                { value: 'SLOT_UPDATED', label: '  SLOT UPDATED' },
                { value: 'SLOT_CREATED', label: '  SLOT CREATED' },
                { value: 'SLOT_DELETED', label: '  SLOT DELETED' },
                { value: 'SLOT_TRANSFERED', label: '  SLOT TRANSFERED' },
              ]}
            />
          </div>
          <div
            style={{ border: '1px solid #d9d9d9' }}
            className="flex justify-center items-center placeholder logSelector w-[250px] !bg-white logtable maxTabletlg:!w-[calc(50%-4px)] !pl-[8px]"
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
                borderRadius: width >= 1200 ? '0px' : '10px',
              }}
              className="!text-text_color"
              onChange={(e) => {
                setStartDate(e && e[0]);
                setEndDate(e && e[1]);
              }}
              suffixIcon={false}
            />
          </div>
          <StudentFilter onChange={setStudent} />
          <div className="flex justify-center items-center placeholder logSelector logtable w-[200px] maxTabletlg:!w-[calc(50%-4px)]">
            <Select
              placeholder={(
                <div className="flex">
                  <div className="flex justify-center items-center w-[30px]  h-[30px] ">
                    <Image
                      src="/assets/icons/user.svg"
                      alt="img"
                      width={30}
                      height={30}
                      preview={false}
                    />
                  </div>
                  &nbsp;
                  <div className=" !font-bold !text-[14px] text-text_color mt-[5px]">User</div>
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
        </div>
      </div>
      <Table
        dataSource={flattedData?.map((item: any) => {
          let role: string | null = null;

          if (item?.actionBy?.role === 'STUDENT') {
            role = 'Student';
          } else if (item?.actionBy?.role === 'AGENT') {
            role = 'Agent';
          } else if (item?.actionBy?.role === 'TEACHER') {
            role = 'Teacher';
          } else if (item?.actionBy?.role === 'HR') {
            role = 'Hr';
          } else if (item?.actionBy?.role === 'SCHEDULER') {
            role = 'Scheduler';
          } else if (item?.actionBy?.role === 'MAIN_SCHEDULER') {
            role = 'MainScheduler';
          } else if (item?.actionBy?.role === 'ADMIN') {
            role = 'Admin';
          } else {
            role = item?.actionBy?.role;
          }

          const userData = role ? item?.actionBy?.[role] : undefined;
          const formatDate = dayjs(item?.createdAt).format('ddd DD-MMM-YYYY');
          const formatTime = dayjs(item?.createdAt).format('hh:mm A');
          return {
            key: item?.id,
            createdDate: `${formatDate}    ${formatTime} `,
            username: `${userData?.firstName} ${userData?.lastName} (${item?.actionBy?.username})`,
            role: item?.actionBy?.role,
            action: item?.action?.replaceAll('_', ' '),
            // description: item?.description,
            description: (
              // eslint-disable-next-line react/no-danger
              <div dangerouslySetInnerHTML={{ __html: item?.description }} />
            ),
          };
        })}
        className="customLogsTable"
        columns={columns}
        pagination={{
          pageSize,
          total: data?.pages[0]?.count,
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
          showTitle: true,
          showSizeChanger: true,
          current: currentPage,
          onChange: (pageNumber: any, sizePage: any) => {
            setCurrentPage(pageNumber);
            handlePageination(pageNumber, sizePage);
          },
        }}
        scroll={{
          x: isTableEmpty ? undefined : 'calc(1000px + 10%)',
          y: isTableEmpty ? undefined : 'calc(100vh - 380px)',
        }}
        style={{ width: '100%' }}
        loading={isLoading || isRefetching}
        rowClassName={(record, index) => (index % 2 === 0 ? 'custom-even' : 'custom-odd')}
        locale={{
          emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Logs" />,
        }}
      />
    </div>
  );
}

export default LogHistoryTable;
