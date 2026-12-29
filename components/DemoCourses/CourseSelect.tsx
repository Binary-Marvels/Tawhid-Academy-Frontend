import { Button, Empty, Select } from 'antd';
import React, { useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { getCourses } from '../../services/courses';
import useDebounce from '../../utils/debounce';

function CourseSelect({ value, onChange }: any) {
  const [searchCourseString, setSearchCourseString] = useState<string | null>('');
  const debouncedSearchCourseTerm = useDebounce(searchCourseString, 300);

  const {
    data: courseData,
    isLoading: courseLoading,
    fetchNextPage: fetchNextPageCourse,
    hasNextPage: hasNextPageCourse,
  } = useInfiniteQuery(
    ['courses', debouncedSearchCourseTerm],
    ({ pageParam = 0 }) => getCourses({
        skip: pageParam,
        take: 10,
        search: debouncedSearchCourseTerm,
        // createdBy: 'USER',
      }),
    {
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
    },
  );

  const flattedCourseData = courseData?.pages?.flatMap((page) => page?.courses) || [];

  const handleLoadMoreCourses = (event: any) => {
    event.stopPropagation();
    if (hasNextPageCourse) {
      fetchNextPageCourse();
    }
  };

  const courseOptions = [
    ...flattedCourseData.map((item: any) => ({
      key: item?.id,
      label: item?.title,
      value: item?.id,
    })),
    ...(hasNextPageCourse
      ? [
          {
            label: (
              <div className="flex justify-start items-start w-full">
                <Button type="link" onClick={handleLoadMoreCourses} className="w-full">
                  {courseLoading ? 'Loading...' : 'Load More'}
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
      value={value}
      showSearch
      placeholder="Exp. Beginner Qaida"
      optionFilterProp="label"
      onSearch={(val) => setSearchCourseString(val)}
      options={courseOptions}
      onSelect={(val) => {
        if (val === 'load_more') {
          fetchNextPageCourse();
        }
        onChange?.(val);
      }}
      className="!w-full no-border-select"
      allowClear
      notFoundContent={<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Course" />}
    />
  );
}

export default CourseSelect;
