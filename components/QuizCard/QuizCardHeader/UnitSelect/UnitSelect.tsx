/* eslint-disable react-hooks/exhaustive-deps */
import { Button, Empty, Select } from 'antd';
import React, { useEffect, useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { getUnits } from '../../../../services/units';
import useDebounce from '../../../../utils/debounce';

// eslint-disable-next-line react/require-default-props
function UnitSelect({
  courseId,
  unitId,
  setUnitId,
  type,
}: {
  type?: string;
  courseId: any;
  unitId: any;
  setUnitId: any;
}) {
  const [searchUnitString, setSearchUnitString] = useState<string | null>('');

  const debouncedSearchCourseTerm = useDebounce(searchUnitString, 300);
  useEffect(() => {
    setUnitId(null);
  }, [courseId]);

  const {
    data: unitData,
    isLoading: unitLoading,
    fetchNextPage: fetchNextPageSubject,
    hasNextPage: hasNextPageSubject,
  } = useInfiniteQuery(
    ['quiz-header-units', courseId],
    ({ pageParam = 0 }) => getUnits({
        skip: pageParam,
        take: 10,
        courseId,
        search: debouncedSearchCourseTerm,
      }),
    {
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      enabled: type === 'Lesson' && !!courseId,
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
    },
  );

  const flattedSubjectData = unitData?.pages?.flatMap((page) => page?.data) || [];

  const handleLoadMoreSubjects = (event: any) => {
    event.stopPropagation();
    if (hasNextPageSubject) {
      fetchNextPageSubject();
    }
  };

  const allUnits = [
    ...flattedSubjectData.map((item: any) => ({
      key: item?.id,
      label: item?.title,
      value: item?.id,
    })),
    ...(hasNextPageSubject
      ? [
          {
            label: (
              <div className="flex justify-start items-start w-full">
                <Button type="link" onClick={handleLoadMoreSubjects} className="w-full">
                  {unitLoading ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            ),
            value: 'load_more',
          },
        ]
      : []),
  ];
  return (
    <Select
      showSearch
      placeholder="Select Units"
      optionFilterProp="label"
      value={unitId}
      disabled={!courseId}
      onSearch={(val) => setSearchUnitString(val)}
      options={allUnits}
      onChange={(e) => setUnitId(e)}
      allowClear
      className="customSelect w-full p-[10px] h-[40px] pr-[1px] bg-white rounded-[30px] border-solid border-[1px] border-[#d9d9d9]"
      notFoundContent={<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Units" />}
    />
  );
}
UnitSelect.defaultProps = { type: undefined };

export default UnitSelect;
