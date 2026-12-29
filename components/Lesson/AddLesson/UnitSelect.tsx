/* eslint-disable react/require-default-props */
import React from 'react';
import { useInfiniteQuery } from 'react-query';
import { Button, Select } from 'antd';
import { getUnits } from '../../../services/units';

interface SubjectSelectProps {
  value?: string; // This allows Form.Item to control the selected value
  placeholder?: string; // This allows Form.Item to control the selected value
  onChange?: (value: string) => void; // This will update Form.Item when selection changes
}

function UnitSelect({ value, placeholder, onChange }: SubjectSelectProps) {
  const {
    data: unitData,
    isLoading: unitLoading,
    fetchNextPage: fetchNextPageSubject,
    hasNextPage: hasNextPageSubject,
  } = useInfiniteQuery(
    ['lesson-units'],
    ({ pageParam = 0 }) => getUnits({
        skip: pageParam,
        take: 10,
      }),
    {
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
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

  const subjectOptions = [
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
                <Button
                  type="link"
                  onClick={handleLoadMoreSubjects}
                  className="w-full"
                >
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
      placeholder={placeholder || "Exp. Quran"}
      optionFilterProp="label"
      mode="multiple"
      maxTagCount={3}
      options={subjectOptions}
      value={value} // Bind value to Form.Item
      onChange={onChange} // Ensure Form.Item updates when selection changes
    />
  );
}

export default UnitSelect;
