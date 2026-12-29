/* eslint-disable max-len */
import {
 Button, DatePicker, Empty, Image, Select, Table,
} from 'antd';
import React, { useState } from 'react';
import { InfiniteData, useInfiniteQuery } from 'react-query';
import { InteractionOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { getEmailLogs } from '../../services/logs';
import useDebounce from '../../utils/debounce';
import useWindowSize from '../../hooks/windowDimensions';
import { getStudents } from '../../services/students';
import { getBgColorEmailLog } from '../../utils/slotStatusColors';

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

function EmailLogsTable() {
  const [pageSize, setPageSize] = useState<number>(10);
  const [take, setTake] = useState<number>(10);
  const [skip, setSkip] = useState<number>(0);
  const [status, setStatus] = useState<any | null>(null);
  const [usersId, setUserId] = useState<any | null>(null);
  const [search, setSearch] = useState<string>('');
  const [startDate, setStartDate] = useState<any>(dayjs()?.startOf('day'));
  const [endDate, setEndDate] = useState<any>(dayjs()?.endOf('day'));
  const debounceSearchTerm = useDebounce(search, 300);
  const { width } = useWindowSize();
  const [currentPage, setCurrentPage] = useState(1);

  const columns: ColumnType[] = [
    {
      title: 'Date',
      dataIndex: 'createdDate',
      key: 'createdDate',
      align: 'center',
      width: 200,
    },
    {
      title: 'Email',
      dataIndex: 'receipt',
      key: 'receipt',
      align: 'center',
      width: 200,
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      align: 'center',
      width: 200,
      render: (text: any) => {
        const bgColor = getBgColorEmailLog(text);
        return (
          <span
            style={{ background: `${bgColor}` }}
            className="px-[10px] py-[6px] inline-block !w-[93px] !h-[27px] text-white text-[12px] font-[700] rounded-[4.5px]"
          >
            {text}
          </span>
        );
      },
    },
    {
      title: 'Subject',
      dataIndex: 'subject',
      key: 'subject',
      align: 'left',
      width: 350,
    },
    {
      title: 'Error',
      dataIndex: 'errorReason',
      key: 'errorReason',
      align: 'left',
      width: 350,
    },
  ];

  // Construct the query key
  const queryKey = ['get-email-logs', skip, pageSize, status, usersId, startDate, endDate];

  const { data, isLoading, isRefetching } = useInfiniteQuery(
    queryKey,
    () =>
      // eslint-disable-next-line implicit-arrow-linebreak
      getEmailLogs({
        skip,
        take,
        status,
        usersId,
        startDate: startDate && dayjs(startDate)?.startOf('day')?.toISOString(),
        endDate: endDate && dayjs(endDate)?.endOf('day')?.toISOString(),
      }),
    {
      select: (res: InfiniteData<any>) => ({
        pages: res?.pages
          .map((val: any) => (val?.emailLogs?.length > 0 ? val?.emailLogs : []))
          .flat(),
        pageParams: res.pageParams,
      }),
    },
  );

  const {
    data: users,
    fetchNextPage,
    isFetching,
    hasNextPage,
  } = useInfiniteQuery(
    ['students', debounceSearchTerm],
    ({ pageParam = 0 }) => getStudents({
        skip: pageParam,
        take: 10,
        search: debounceSearchTerm,
      }),
    {
      select: (res: InfiniteData<any>) => ({
        pages: res?.pages?.map((val) => val?.students).flat(),
        pageParams: res.pageParams,
      }),
      keepPreviousData: true,
      getNextPageParam: (lastPage) => lastPage.nextFrom,
    },
  );

  const handleLoadMoreOption = (event: any) => {
    event.stopPropagation();
    if (hasNextPage) {
      fetchNextPage();
    }
  };

  const userOptions = [
    ...(users?.pages?.map((item: any) => ({
      label: `${item?.Student?.firstName} ${item?.Student?.lastName} (${item?.username})`,
      value: item?.id,
    })) || []),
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

  const uniqueOptions = userOptions
    && [...new Set(userOptions?.map((child: any) => child?.value))].map((value) => ({
      label: userOptions && userOptions.find((child: any) => child?.value === value)?.label,
      value,
    }));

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

  return (
    <div className="flex justify-center items-center flex-col w-full mb-[30px]">
      <div
        style={{ borderTopRightRadius: '21px', borderTopLeftRadius: '21px' }}
        className="flex justify-center items-center w-full pt-[20px] px-[20px] maxTabletlg:flex-col bg-white"
      >
        <div className="flex justify-start items-center shrink-0 maxTabletlg:w-full !text-text_color font-[600] text-[25px] mb-[20px]">
          Email Logs
        </div>
        <div className="flex justify-end items-center flex-1 min-w-0 maxTabletlg:w-full text-[36px] mb-[20px] pl-[20px] font-[700] maxTabletlg:!pl-0 maxTabletlg:flex-wrap maxTabletlg:gap-[8px] selectorHeight">
          <div className="flex justify-center items-center placeholder logfilter logtable w-[200px] maxTabletlg:!w-[calc(50%-4px)]">
            <Select
              placeholder={(
                <div className="flex items-center">
                  <div className="flex justify-center items-center w-[30px]  h-[30px] ">
                    <InteractionOutlined className="text-[20px] font-extrabold pr-[10px]" />
                  </div>
                  &nbsp;
                  <div className=" !font-bold !text-[14px] text-text_color mt-[5px]">Labels</div>
                </div>
              )}
              allowClear
              showSearch
              style={{ width: '100%', height: 40 }}
              onChange={(e: any) => setStatus(e)}
              options={[
                { value: 'PENDING', label: 'Pending' },
                { value: 'SENT', label: 'Send' },
                { value: 'FAILED', label: 'Failed' },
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
              onChange={(e) => {
                setStartDate(e && e[0]);
                setEndDate(e && e[1]);
              }}
              suffixIcon={false}
            />
          </div>
          <div className="flex justify-center items-center placeholder logSelector logtable w-[200px] maxTabletlg:!w-full">
            <Select
              placeholder={(
                <div className="flex items-center">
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
                  <div className=" !font-bold !text-[14px] text-text_color mt-[5px]">Students</div>
                </div>
              )}
              style={{ width: '100%', height: 40 }}
              allowClear
              showSearch
              onSearch={(e: string) => handleSearch(e)}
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
        dataSource={
          data && data?.pages?.length > 0
            ? data?.pages?.map((item: any) => {
                const formatDate = dayjs(item?.createdAt).format('ddd DD-MMM-YYYY');
                const formatTime = dayjs(item?.createdAt).format('hh:mm A');
                return {
                  key: item?.id,
                  createdDate: `${formatDate} ${formatTime}`,
                  receipt: item?.receipt,
                  status: item?.status,
                  errorReason: item?.errorReason,
                  subject: (
                    // eslint-disable-next-line react/no-danger
                    <div dangerouslySetInnerHTML={{ __html: item?.subject }} />
                  ),
                };
              })
            : []
        }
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
          x: 'calc(1000px + 10%)',
        }}
        style={{ width: '100%' }}
        loading={isLoading || isRefetching}
        // rowClassName={(record, index) => (index % 2 === 0 ? 'even-row' : 'odd-row')}
        locale={{
          emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Email Logs" />,
        }}
      />
    </div>
  );
}

export default EmailLogsTable;
