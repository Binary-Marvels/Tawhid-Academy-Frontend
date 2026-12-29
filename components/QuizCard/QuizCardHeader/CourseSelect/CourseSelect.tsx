/* eslint-disable react-hooks/exhaustive-deps */
import {
 Button, Empty, message, Select,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { AxiosError } from 'axios';
import useDebounce from '../../../../utils/debounce';
import { getCourses } from '../../../../services/courses';
import { ErrorResponse } from '../../../Users/UserTable.interface';

function CourseSelect({
  setCourseId,
  type,
  subjectId,
}: {
  setCourseId: any;
  type?: string;
  subjectId?: any;
}) {
  const [searchCourseString, setSearchCourseString] = useState<string | null>('');

  const debouncedSearchCourseTerm = useDebounce(searchCourseString, 300);
  const [isDisabled, setIsDisabled] = useState<any>(false);
  const {
    data: getCoursesData,
    isLoading: getCoursesIsLoading,
    isFetching: getCoursesIsFetching,
    hasNextPage: getCoursesHasNextPage,
    fetchNextPage: getCoursesFetchNextPage,
  } = useInfiniteQuery(
    ['quiz-header-courses', debouncedSearchCourseTerm, subjectId],
    ({ pageParam = 0 }) => getCourses({
      skip: pageParam,
      take: 10,
      selectedSubjectId: subjectId,
      search: debouncedSearchCourseTerm,
      // createdBy: 'USER',
    }),
    {
      onError: (err: AxiosError<ErrorResponse>) => {
        message.error({
          content: err?.response?.data?.message,
        });
      },
      enabled: type === 'Lesson' && !!subjectId,
      keepPreviousData: true,
      getNextPageParam: (lastPage) => lastPage.nextFrom,
    },
  );

  const handleLoadMoreCoursesOption = (event: any) => {
    event.stopPropagation();
    if (getCoursesHasNextPage) {
      getCoursesFetchNextPage();
    }
  };

  const allCourses: any[] = [
    ...(getCoursesData?.pages?.flatMap((page: any) => page?.courses?.map((course: any) => ({
        label: `${course?.title}`,
        value: course?.id,
      }))) || []),
    ...(getCoursesHasNextPage
      ? [
          {
            key: 'loadMore',
            label: (
              <div className="flex justify-start items-start w-full">
                <Button
                  type="link"
                  disabled={getCoursesIsLoading || getCoursesIsFetching}
                  onClick={(event) => handleLoadMoreCoursesOption(event)}
                  className="w-full"
                >
                  {getCoursesIsLoading || getCoursesIsFetching ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];
  useEffect(() => {
    if (type === 'Lesson' && !subjectId) {
      setIsDisabled(true);
    } else {
      setIsDisabled(false);
    }
  }, [subjectId]);

  return (
    <Select
      showSearch
      placeholder="Select Courses"
      optionFilterProp="label"
      onSearch={(val) => setSearchCourseString(val)}
      options={allCourses}
      onChange={(e) => setCourseId(e)}
      disabled={isDisabled}
      allowClear
      className="customSelect w-full p-[10px] h-[40px] pr-[1px] bg-white rounded-[30px] border-solid border-[1px] border-[#d9d9d9]"
      notFoundContent={<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Courses" />}
    />
  );
}
CourseSelect.defaultProps = {
  type: undefined,
  subjectId: undefined,
};

export default CourseSelect;
