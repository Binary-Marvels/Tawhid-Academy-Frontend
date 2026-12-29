import { Button, Select, Spin } from 'antd';
import React, { useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import useDebounce from '../../../utils/debounce';
import { getReferredStudents } from '../../../services/referFriend';

interface ReferredStudentSelectProps {
  disable?: boolean;
  value?: number;
  onChange?: (value: number | undefined) => void;
}

function ReferredStudentSelect({ disable = false, value, onChange }: ReferredStudentSelectProps) {
  const [searchString, setSearchString] = useState<string>('');
  const debouncedSearchTerm = useDebounce(searchString, 300);
  const {
 data, isLoading, fetchNextPage, isFetching, hasNextPage,
} = useInfiniteQuery(
    ['referred-students', debouncedSearchTerm],
    ({ pageParam = 0 }) => getReferredStudents({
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

  const flattedData: any = data?.pages?.map((val) => val?.refers).flat();

  const handleLoadMoreOption = (event: any) => {
    event.stopPropagation();
    if (hasNextPage) {
      fetchNextPage();
    }
  };
  const studentOptions = [
    ...(flattedData?.map((item: any) => ({
      key: item?.id,
      label: `${item?.StudentName} (${item?.Refral?.RefralGuardianEmail})`,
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

  const studentChangeHandler = (val: number | undefined) => {
    onChange?.(val);
    if (debouncedSearchTerm) {
      setSearchString('');
    }
  };

  if (isLoading) {
    return <Spin />;
  }

  return (
    <Select
      value={value}
      disabled={disable}
      allowClear
      showSearch
      onSearch={(v: any) => {
        setSearchString(v);
      }}
      filterOption={false}
      placeholder="Referred Student"
      style={{
        width: '100%',
        height: '30px',
      }}
      options={studentOptions}
      onChange={studentChangeHandler}
    />
  );
}

export default ReferredStudentSelect;

ReferredStudentSelect.defaultProps = {
  disable: false,
  value: undefined,
  onChange: undefined,
};
