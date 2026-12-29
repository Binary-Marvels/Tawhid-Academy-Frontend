/* eslint-disable max-len */
import {
  Button, DatePicker, Image, Select,
} from 'antd';
import React, { useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { InteractionOutlined } from '@ant-design/icons';
import { getUsers } from '../../services/auth';
import useDebounce from '../../utils/debounce';
import LMS_LOG_ACTIONS from '../../utils/lmsLogs.constants';

const { RangePicker } = DatePicker;

type Props = {
  onActionsChange: (val: any) => void;
  startDate: any;
  endDate: any;
  onDateChange: (start: any, end: any) => void;
  onUserChange: (val: any) => void;
  width: number;
};

function LmsLogsHeader({
  onActionsChange,
  startDate,
  endDate,
  onDateChange,
  onUserChange,
  width,
}: Props) {
  const [search, setSearch] = useState('');
  const debounceSearchTerm = useDebounce(search, 300);

  const {
    data: teacherUsers,
    hasNextPage,
    isFetching,
    isLoading,
    fetchNextPage,
  } = useInfiniteQuery(
    ['lms-logs-teachers', debounceSearchTerm],
    ({ pageParam = 0 }) => getUsers({
      skip: pageParam,
      take: 10,
      userRole: 'TEACHER',
      debouncedSearchTerm: debounceSearchTerm,
      isIgnoreArchiveUser: true,
    }),
    {
      keepPreviousData: true,
      getNextPageParam: (lastPage: any) => lastPage.nextFrom,
    },
  );

  const handleLoadMoreOption = (event: any) => {
    event.stopPropagation();
    if (hasNextPage) fetchNextPage();
  };

  const flattedDataUser = teacherUsers?.pages?.map((val: any) => val?.users).flat();

  const userOptions = [
    ...(flattedDataUser?.map((item: any) => ({
      label: item?.Teacher?.firstName && item?.Teacher?.lastName
        ? `${item.Teacher.firstName} ${item.Teacher.lastName} (${item?.username})`
        : item?.username,
      value: item?.id,
    })) || []),
    ...(hasNextPage
      ? [
          {
            label: (
              <div className="flex justify-start items-start w-full">
                <Button
                  type="link"
                  disabled={isLoading || isFetching}
                  onClick={handleLoadMoreOption}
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

  const uniqueOptions = [...new Set(userOptions?.map((child: any) => child?.value))].map((value) => ({
    label: userOptions?.find((child: any) => child?.value === value)?.label,
    value,
  }));

  return (
    <div
      style={{ borderTopRightRadius: '21px', borderTopLeftRadius: '21px' }}
      className="flex justify-center items-center w-full pt-[20px] px-[20px] maxTabletlg:flex-col bg-white"
    >
      <div className="flex justify-start items-center shrink-0 maxTabletlg:w-full !text-text_color font-[600] text-[25px] mb-[20px]">
        LMS Logs
      </div>
      <div className="flex justify-end items-center flex-1 min-w-0 maxTabletlg:w-full text-[36px] mb-[20px] pl-[20px] font-[700] maxTabletlg:!pl-0 maxTabletlg:flex-wrap maxTabletlg:gap-[8px] selectorHeight">
        <div className="flex justify-center items-center placeholder logfilter logtable w-[200px] maxTabletlg:!w-[calc(50%-4px)]">
          <Select
            placeholder={(
              <div className="flex">
                <div className="flex justify-center items-center w-[30px] h-[30px]">
                  <InteractionOutlined className="text-[20px] font-extrabold pr-[10px]" />
                </div>
                &nbsp;
                <div className="!font-bold !text-[14px] text-text_color mt-[5px]">Actions</div>
              </div>
            )}
            allowClear
            mode="multiple"
            maxTagCount={1}
            showSearch
            style={{ width: '100%', height: 40 }}
            onChange={onActionsChange}
            options={LMS_LOG_ACTIONS}
          />
        </div>
        <div
          style={{ border: '1px solid #d9d9d9' }}
          className="flex justify-center items-center placeholder logSelector w-[250px] !bg-white logtable maxTabletlg:!w-[calc(50%-4px)] !pl-[8px]"
        >
          <div>
            <div className="flex justify-start items-center w-full pb-[2px]">
              <div className="flex justify-center items-center w-[30px] h-[30px]">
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
            onChange={(e) => onDateChange(e && e[0], e && e[1])}
            suffixIcon={false}
          />
        </div>
        <div className="flex justify-center items-center placeholder logSelector logtable w-[200px] maxTabletlg:!w-full">
          <Select
            placeholder={(
              <div className="flex">
                <div className="flex justify-center items-center w-[30px] h-[30px]">
                  <Image
                    src="/assets/icons/user.svg"
                    alt="img"
                    width={30}
                    height={30}
                    preview={false}
                  />
                </div>
                &nbsp;
                <div className="!font-bold !text-[14px] text-text_color mt-[5px]">Action By</div>
              </div>
            )}
            style={{ width: '100%', height: 40 }}
            allowClear
            showSearch
            onSearch={(e: string) => setSearch(e)}
            mode="multiple"
            filterOption={false}
            maxTagCount={1}
            onChange={(e: any) => {
              onUserChange(e);
              setSearch('');
            }}
            options={uniqueOptions}
          />
        </div>
      </div>
    </div>
  );
}

export default LmsLogsHeader;
