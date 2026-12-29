/* eslint-disable react-hooks/exhaustive-deps */
import { Button, Empty, Select } from 'antd';
import React, { useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import useDebounce from '../../../utils/debounce';
import { getDemoCourses } from '../../../services/demoCourse';

function DemoCourseSelect({ course, setCourse }: { course: any; setCourse: any }) {
  const [searchCourseString, setSearchCourseString] = useState<string | null>('');
  const debouncedSearchCourseTerm = useDebounce(searchCourseString, 300);

  const {
    data: courseData,
    isLoading: courseLoading,
    fetchNextPage: fetchNextPageCourse,
    hasNextPage: hasNextPageCourse,
  } = useInfiniteQuery(
    ['demo-courses', debouncedSearchCourseTerm],
    ({ pageParam = 0 }) => getDemoCourses({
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

  const flattedCourseData = courseData?.pages?.flatMap((page) => page?.demoCourses) || [];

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
      placeholder="Select Course"
      showSearch
      className="customSelect w-full max-w-[200px] p-[10px] h-[30px] bg-white rounded-[10px] border-solid border-[1px] border-[#8E8E93]"
      value={course}
      onSearch={(val) => setSearchCourseString(val)}
      options={courseOptions}
      onSelect={(value) => {
        if (value === 'load_more') {
          fetchNextPageCourse();
        }
      }}
      optionFilterProp="children"
      onChange={(e) => setCourse(e)}
      allowClear
      notFoundContent={<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Course" />}
    />
  );
}

export default DemoCourseSelect;
