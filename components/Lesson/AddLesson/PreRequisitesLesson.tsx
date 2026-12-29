/* eslint-disable react/require-default-props */
import React from 'react';
import { useInfiniteQuery } from 'react-query';
import { Button, Select } from 'antd';
import { getLessons } from '../../../services/lesson';

interface PreRequisitesLessonProps {
  value?: string[]; // Support multiple selection
  onChange?: (value: string[]) => void;
}

function PreRequisitesLesson({ value, onChange }: PreRequisitesLessonProps) {
  const {
    data: lessonData,
    isLoading: lessonLoading,
    fetchNextPage: fetchNextPageLesson,
    hasNextPage: hasNextPageLesson,
  } = useInfiniteQuery(
    ['getAllLessons'],
    ({ pageParam = 0 }) => getLessons({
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

  const flattenedLessonData = lessonData?.pages?.flatMap((page) => page?.data) || [];

  const handleLoadMoreLessons = (event: any) => {
    event.stopPropagation();
    if (hasNextPageLesson) {
      fetchNextPageLesson();
    }
  };

  const lessonOptions = [
    ...flattenedLessonData.map((item: any) => ({
      key: item?.id,
      label: item?.title,
      value: item?.id,
    })),
    ...(hasNextPageLesson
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
    <Select
      showSearch
      placeholder="Exp. Beginner Qaida"
      optionFilterProp="label"
      maxTagCount={3}
      options={lessonOptions}
      value={value} // Bind value to Form.Item
      onChange={onChange} // Ensure Form.Item updates when selection changes
    />
  );
}

export default PreRequisitesLesson;
