/* eslint-disable @typescript-eslint/no-unused-vars */
import {
 Button, Image, Select, Spin,
} from 'antd';
import React, { useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { getStudents } from '../../services/students';
import useDebounce from '../../utils/debounce';

export default function StudentFilter({ onChange, rounded = false }: any) {
  const [searchString, setSearchString] = useState<string>('');
  const debouncedSearchTerm = useDebounce(searchString, 300);
  const {
 data, isLoading, fetchNextPage, isFetching, hasNextPage,
} = useInfiniteQuery(
    ['get-students', debouncedSearchTerm],
    ({ pageParam = 0 }) => getStudents({
        skip: pageParam,
        take: 10,
        search: debouncedSearchTerm,
      }),
    {
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
    },
  );
  const flattedData: any = data?.pages?.map((val) => val?.students).flat();

  const handleLoadMoreOption = (event: any) => {
    event.stopPropagation();
    if (hasNextPage) {
      fetchNextPage();
    }
  };
  const studentOptions = [
    ...(flattedData?.map((item: any) => ({
      key: item?.Student?.id,
      label: `${item?.Student?.firstName} ${item?.Student?.lastName} (${item?.username})`,
      value: item?.id,
      name: `${item?.Student?.firstName} ${item?.Student?.lastName}`,
      username: item?.username,
    })) || []),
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

  if (isLoading) {
    return <Spin />;
  }
  return (
    <div className={`flex justify-center items-center placeholder 
    ${rounded ? "studentFilterRounded" : "logStdfilter"}`}
    >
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
            <div className="!font-bold !text-[14px] text-text_color  mt-[4px]">Student</div>
          </div>
        )}
        style={{ width: '100%', height: 40, borderRadius: 30 }}
        allowClear
        showSearch
        onSearch={(value: any) => {
          setSearchString(value);
        }}
        // mode="multiple"
        filterOption={false}
        maxTagCount={1}
        options={studentOptions}
        onChange={(value, option) => {
          onChange({
            id: value,
            name: option?.name,
            username: option?.username,
          });

          if (debouncedSearchTerm) {
            setSearchString('');
          }
        }}
      />
    </div>
  );
}
