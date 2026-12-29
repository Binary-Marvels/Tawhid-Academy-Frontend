import { Button, Empty, Select } from 'antd';
import React, { useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { getLessons } from '../../../services/lesson';
import useDebounce from '../../../utils/debounce';

function LessonSelect({
  className,
  setLessonId,
}: {
  className?: string
  setLessonId: (lessonId: number | null) => void;
}) {
  const [searchLessonString, setSearchLessonString] = useState<string | null>('');
  const debouncedSearchLessonTerm = useDebounce(searchLessonString, 300);

  const {
 data, isLoading, fetchNextPage, hasNextPage,
} = useInfiniteQuery(
    ['get-lessons'],
    ({ pageParam = 0 }) => getLessons({
        skip: pageParam,
        take: 10,
        search: debouncedSearchLessonTerm,
      }),
    {
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
    },
  );

  const flattedLessonData = data?.pages?.flatMap((page) => page?.data) || [];

  const handleLoadMoreLessons = (event: any) => {
    event.stopPropagation();
    if (hasNextPage) {
      fetchNextPage();
    }
  };

  const allLessons = [
    ...flattedLessonData.map((item: any) => ({
      key: item?.id,
      label: item?.title,
      value: item?.id,
    })),
    ...(hasNextPage
      ? [
          {
            label: (
              <div className="flex justify-start items-start w-full">
                <Button type="link" onClick={handleLoadMoreLessons} className="w-full">
                  {isLoading ? 'Loading...' : 'Load More'}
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
      placeholder="Search Lesson"
      optionFilterProp="label"
      onSearch={(val) => setSearchLessonString(val)}
      options={allLessons}
      onChange={(e) => setLessonId(e)}
      allowClear
      className={`customSelect w-full p-[10px] bg-white border-solid border-[1px]  ${className || 'border-[#8E8E93] rounded-[10px] h-[30px] max-w-[200px]'}`}
      notFoundContent={<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Lessons" />}
    />
  );
}

export default LessonSelect;

LessonSelect.defaultProps = {
  className: '',
};
