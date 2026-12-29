/* eslint-disable react-hooks/exhaustive-deps */
import { Button, Empty, Select } from 'antd';
import React, { useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { getCourses } from '../../../services/courses';
import useDebounce from '../../../utils/debounce';

function CourseSelect({
  courseId,
  setCourseId,
}: {
  courseId: number | undefined;
  setCourseId: React.Dispatch<React.SetStateAction<number | undefined>>;
}) {
  const [searchCourseString, setSearchCourseString] = useState<string | null>('');

  const debouncedSearchCourseTerm = useDebounce(searchCourseString, 300);

  const {
    data: courseData,
    isLoading: courseLoading,
    fetchNextPage: fetchNextPageCourse,
    hasNextPage: hasNextPageCourse,
  } = useInfiniteQuery(
    ['shared-course-select', debouncedSearchCourseTerm],
    ({ pageParam = 0 }) => getCourses({
        skip: pageParam,
        take: 10,
        search: debouncedSearchCourseTerm,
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

  const allCourses = [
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
      showSearch
      placeholder="Select your Course"
      optionFilterProp="label"
      value={courseId}
      options={allCourses}
      onChange={(val) => setCourseId(val)}
      onSearch={(val) => setSearchCourseString(val)}
      allowClear
      className="customSelect w-full h-[40px] bg-white rounded-[30px] border-solid border-[1px] border-[#d9d9d9]"
      popupClassName="!min-w-[220px] !left-1/2 !-translate-x-1/2"
      getPopupContainer={(trigger) => trigger.parentElement}
      notFoundContent={<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Courses" />}
    />
  );
}

export default CourseSelect;
