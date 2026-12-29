/* eslint-disable react/require-default-props */
/* eslint-disable react-hooks/exhaustive-deps */
import {
 Button, Empty, Select, Spin,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import useDebounce from '../../utils/debounce';
import { getStudents } from '../../services/students';
import useStudentStore from '../../store/studentStore';

function StudentSelect({
  isCloseable = false,
  isActive = true,
  className,
  value,
  onChange,
}: {
  isActive?: boolean;
  isCloseable?: boolean;
  className?: string;
  // when onChange is passed, the global student store is not used
  value?: { id: number | null; name: string };
  onChange?: (id: number | null, name: string) => void;
}) {
  const storeStudentId = useStudentStore((state: any) => state.selectedStudentId);
  const setStoreStudentId = useStudentStore((state: any) => state.setSelectedStudentId);
  const storeStudentName = useStudentStore((state: any) => state.selectedStudentName);
  const setStoreStudentName = useStudentStore((state: any) => state.setSelectedStudentName);
  const selectedStudentId = onChange ? value?.id : storeStudentId;
  const selectedStudentName = onChange ? value?.name : storeStudentName;
  const setSelectedStudent = (id: number | null, name: string) => {
    if (onChange) {
      onChange(id, name);
    } else {
      setStoreStudentId(id);
      setStoreStudentName(name);
    }
  };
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
        isActive,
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
      key: item?.id,
      label: `${item?.Student?.firstName} ${item?.Student?.lastName} (${item?.username})`,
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

  const studentChangeHandler = (e: any, values: any) => {
    setSelectedStudent(e, values?.label);
    if (debouncedSearchTerm) {
      setSearchString('');
    }
  };

  useEffect(() => {
    if (!isCloseable && !selectedStudentId && flattedData?.length) {
      setSelectedStudent(
        flattedData[0]?.id,
        `${flattedData[0]?.Student?.firstName} ${flattedData[0]?.Student?.lastName} (${flattedData[0]?.username})`,
      );
    }
  }, [flattedData, selectedStudentId]);

  if (isLoading && !selectedStudentId) {
    return <Spin />;
  }

  return (
    <Select
      value={
        selectedStudentId ? { value: selectedStudentId, label: selectedStudentName } : undefined
      }
      allowClear
      showSearch
      onSearch={(searchValue: any) => {
        setSearchString(searchValue);
      }}
      filterOption={false}
      placeholder="Select Student"
      className={
        className
        || 'customSelect w-full p-[10px] h-[30px] bg-white !text-[#868686] rounded-[10px] border-solid border-[1px] border-[#868686]'
      }
      style={{ width: '100%', height: '30px', padding: '0px' }}
      options={studentOptions}
      onChange={(e, option) => studentChangeHandler(e, option)}
      notFoundContent={<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Students" />}
    />
  );
}

export default StudentSelect;
