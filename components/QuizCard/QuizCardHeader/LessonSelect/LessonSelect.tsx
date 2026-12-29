/* eslint-disable react-hooks/exhaustive-deps */
import {
 Button, Empty, Select, Tooltip,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import useDebounce from '../../../../utils/debounce';
import { getLessons } from '../../../../services/lesson';

function LessonSelect({
  courseId,
  unitId,
  lessonId,
  setLesson,
}: {
  courseId: any;
  unitId: any;
  lessonId: any;
  setLesson: any;
}) {
  const [searchLessonString, setSearchLessonString] = useState<string | null>('');

  const debouncedSearchLessonTerm = useDebounce(searchLessonString, 300);
  useEffect(() => {
    setLesson(null);
  }, [courseId, unitId]);
  const {
    data: lessonData,
    isLoading: lessonLoading,
    fetchNextPage: fetchNextPageSubject,
    hasNextPage: hasNextPageSubject,
  } = useInfiniteQuery(
    ['quiz-header-lesson'],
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

  const flattedLessonData = lessonData?.pages?.flatMap((page) => page?.data) || [];

  const handleLoadMoreLessons = (event: any) => {
    event.stopPropagation();
    if (hasNextPageSubject) {
      fetchNextPageSubject();
    }
  };

  const allLessons = [
    ...flattedLessonData.map((item: any) => ({
      key: item?.id,
      label: item?.title,
      value: item?.id,
    })),
    ...(hasNextPageSubject
      ? [
          {
            label: (
              <div className="flex justify-start items-start w-full">
                <Button type="link" onClick={handleLoadMoreLessons} className="w-full">
                  {lessonLoading ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            ),
            value: 'load_more',
          },
        ]
      : []),
  ];
  return (
    <Tooltip title="Search Lessons">
      <Select
        showSearch
        placeholder="Search Lesson"
        optionFilterProp="label"
        value={lessonId}
        disabled={!courseId || !unitId}
        onSearch={(val) => setSearchLessonString(val)}
        options={allLessons}
        onChange={(e) => setLesson(e)}
        allowClear
        className="customSelect w-full max-w-[200px] p-[10px] h-[40px] pr-[1px] bg-white rounded-[30px] border-solid border-[1px] border-[#d9d9d9]"
        notFoundContent={<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Lessons" />}
      />
    </Tooltip>
  );
}

export default LessonSelect;
