import {
 Button, Empty, Select, Spin,
} from 'antd';
import React, { useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { getStudents } from '../../../services/students';
import useDebounce from '../../../utils/debounce';

function StudentSelect({
 studentId, setStudentId, className, initialLabel,
}: any) {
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

  const hasSelectedInResults = flattedData?.some(
    (item: any) => item?.Student?.id === studentId,
  );

  const studentOptions = [
    ...(studentId && initialLabel && !hasSelectedInResults
      ? [{ key: studentId, label: initialLabel, value: studentId }]
      : []),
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

  if (isLoading && !studentId) {
    return <Spin />;
  }

  return (
    <Select
      value={studentId}
      allowClear
      showSearch
      onSearch={(value: any) => {
        setSearchString(value);
      }}
      filterOption={false}
      placeholder="Select Student"
      className={`customSelect w-full max-w-[200px] p-[10px] h-[30px] bg-white rounded-[10px] border-solid border-[1px] border-[#8E8E93] ${className || ''}`}
      style={{ width: '100%', height: '30px', padding: '0px' }}
      options={studentOptions}
      onChange={studentChangeHandler}
      notFoundContent={<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Students" />}
    />
  );
}

export default StudentSelect;
