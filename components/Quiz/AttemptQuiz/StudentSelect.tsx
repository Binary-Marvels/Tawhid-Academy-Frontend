import { Button, Select, Spin } from 'antd';
import React, { useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { getStudents } from '../../../services/students';
import useDebounce from '../../../utils/debounce';

function StudentSelect({ studentId, studentName, setStudentId }: any) {
  const [searchString, setSearchString] = useState<string>('');
  const debouncedSearchTerm = useDebounce(searchString, 300);
  const {
 data, isLoading, fetchNextPage, isFetching, hasNextPage,
} = useInfiniteQuery(
    ['students', debouncedSearchTerm],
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
      value: item?.Student?.id,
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

  const studentChangeHandler = (e: any) => {
    setStudentId(e);
    if (debouncedSearchTerm) {
      setSearchString('');
    }
  };

  if (isLoading && !studentId && !studentName) {
    return <Spin />;
  }

  return (
    <Select
      disabled
      value={studentId ? { label: studentName, value: studentId } : undefined}
      allowClear
      showSearch
      onSearch={(value: any) => {
        setSearchString(value);
      }}
      filterOption={false}
      placeholder="Add Students"
      className="w-full min-w-[170px] !h-[38px] !rounded-[5px] !border-none text-center bg-[#F6F6F6] text-text_color text-[14px]"
      style={{ width: '100%', height: '40px', padding: '0px' }}
      options={studentOptions}
      onChange={studentChangeHandler}
    />
  );
}

export default StudentSelect;
