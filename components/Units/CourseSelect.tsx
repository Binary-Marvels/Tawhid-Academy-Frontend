/* eslint-disable react-hooks/exhaustive-deps */
import { Button, Select } from 'antd';
import React, { useEffect, useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { getCourses } from '../../services/courses';
import useDebounce from '../../utils/debounce';

function CourseSelect({
 isSubjectNeeded = true, subject, course, setCourse,
}: any) {
  const [searchCourseString, setSearchCourseString] = useState<string | null>('');
  const debouncedSearchCourseTerm = useDebounce(searchCourseString, 300);
  useEffect(() => {
    setCourse(null);
  }, [subject]);
  const {
    data: courseData,
    isLoading: courseLoading,
    fetchNextPage: fetchNextPageCourse,
    hasNextPage: hasNextPageCourse,
  } = useInfiniteQuery(
    ['courses', subject, debouncedSearchCourseTerm],
    ({ pageParam = 0 }) => getCourses({
      skip: pageParam,
      take: 10,
      selectedSubjectId: subject,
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

  const disable = isSubjectNeeded ? !subject : false;

  return (
    <Select
      className="customSelect w-full max-w-[200px] p-[10px] h-[40px] pr-[1px] bg-white rounded-[30px] !border-none"
      placeholder="Select Course"
      showSearch
      value={course}
      onSearch={(val) => setSearchCourseString(val)}
      disabled={disable}
      options={courseOptions}
      onSelect={(value) => {
        if (value === 'load_more') {
          fetchNextPageCourse();
        }
      }}
      optionFilterProp="children"
      onChange={(e) => setCourse(e)}
      allowClear
    />
  );
}

export default CourseSelect;
