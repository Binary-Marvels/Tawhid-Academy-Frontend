/* eslint-disable react-hooks/exhaustive-deps */
import { Button, Empty, Select } from 'antd';
import React, { useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { getUnits } from '../../../services/units';
import useDebounce from '../../../utils/debounce';

function UnitSelect({
  unitId,
  setUnitId,
}: {
  unitId: number | undefined;
  setUnitId: React.Dispatch<React.SetStateAction<number | undefined>>;
}) {
  const [searchUnitString, setSearchUnitString] = useState<string | null>('');

  const debouncedSearchUnitTerm = useDebounce(searchUnitString, 300);

  const {
    data: unitData,
    isLoading: unitLoading,
    fetchNextPage: fetchNextPageUnit,
    hasNextPage: hasNextPageUnit,
  } = useInfiniteQuery(
    ['shared-unit-select', debouncedSearchUnitTerm],
    ({ pageParam = 0 }) => getUnits({
        skip: pageParam,
        take: 10,
        search: debouncedSearchUnitTerm,
      }),
    {
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
    },
  );

  const flattedUnitData = unitData?.pages?.flatMap((page) => page?.data) || [];

  const handleLoadMoreUnits = (event: any) => {
    event.stopPropagation();
    if (hasNextPageUnit) {
      fetchNextPageUnit();
    }
  };

  const allUnits = [
    ...flattedUnitData.map((item: any) => ({
      key: item?.id,
      label: item?.title,
      value: item?.id,
    })),
    ...(hasNextPageUnit
      ? [
          {
            label: (
              <div className="flex justify-start items-start w-full">
                <Button type="link" onClick={handleLoadMoreUnits} className="w-full">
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
      placeholder="Select your Unit"
      optionFilterProp="label"
      value={unitId}
      options={allUnits}
      onChange={(val) => setUnitId(val)}
      onSearch={(val) => setSearchUnitString(val)}
      allowClear
      className="customSelect w-full h-[40px] bg-white rounded-[30px] border-solid border-[1px] border-[#d9d9d9]"
      popupClassName="!min-w-[220px] !left-1/2 !-translate-x-1/2"
      getPopupContainer={(trigger) => trigger.parentElement}
      notFoundContent={<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Units" />}
    />
  );
}

export default UnitSelect;
