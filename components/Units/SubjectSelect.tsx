import { Button, Select } from 'antd';
import React from 'react';
import { useInfiniteQuery } from 'react-query';
import { getSubjects } from '../../services/subjects';

function SubjectSelect({ setSubject }: any) {
  const {
    data: subjectData,
    isLoading: subjectLoading,
    fetchNextPage: fetchNextPageSubject,
    hasNextPage: hasNextPageSubject,
  } = useInfiniteQuery(
    ['subjects'],
    ({ pageParam = 0 }) => getSubjects({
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

  const flattedSubjectData = subjectData?.pages?.flatMap((page) => page?.subjects) || [];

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
                <Button type="link" onClick={handleLoadMoreSubjects} className="w-full">
                  {subjectLoading ? 'Loading...' : 'Load More'}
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
      className="customSelect w-full max-w-[200px] p-[10px] h-[40px] pr-[1px] bg-white rounded-[30px] !border-none"
      placeholder="Select Subject"
      showSearch
      options={subjectOptions}
      onSelect={(value) => {
        if (value === 'load_more') {
          fetchNextPageSubject();
        }
      }}
      optionFilterProp="children"
      onChange={(e) => setSubject(e)}
      allowClear
    />
  );
}

export default SubjectSelect;
