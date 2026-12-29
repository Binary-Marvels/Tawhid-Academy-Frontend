import {
  Button, Empty, Form, message, Select,
} from 'antd';
import React, { useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { AxiosError } from 'axios';
import useDebounce from '../../utils/debounce';
import { getCourses } from '../../services/courses';
import { ErrorResponse } from '../Users/UserTable.interface';

export default function SelectCourse({ initialValues }: any) {
  const [searchCourseString, setSearchCourseString] = useState<string | null>(
    '',
  );
  const debouncedSearchCourseTerm = useDebounce(searchCourseString, 300);
  const {
    data: getCoursesData,
    isLoading: getCoursesIsLoading,
    isFetching: getCoursesIsFetching,
    hasNextPage: getCoursesHasNextPage,
    fetchNextPage: getCoursesFetchNextPage,
  } = useInfiniteQuery(
    ['get-all-courses', debouncedSearchCourseTerm],
    ({ pageParam = 0 }) => getCourses({
      skip: pageParam,
      take: 10,
      search: debouncedSearchCourseTerm,
      // createdBy: 'USER',
    }),
    {
      onError: (err: AxiosError<ErrorResponse>) => {
        message.error({
          content: err?.response?.data?.message,
        });
      },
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
                {getCoursesIsLoading || getCoursesIsFetching
                  ? 'Loading...'
                  : 'Load More'}
              </Button>
            </div>
          ),
        },
      ]
      : []),
  ];

  return (
    <div className="w-full">
      <div className="flex justify-center items-center w-full h-full">
        <Form.Item
          name="preReqCourseId"
          label="Pre-Requisites Courses:"
          initialValue={
            initialValues?.preReqCourseId
            && Number(initialValues?.preReqCourseId)
          }
          className="w-full input h-full"
          rules={[
            {
              required: false,
              message: 'Select Pre-Requisites course!',
            },
          ]}
        >
          <Select
            showSearch
            placeholder="Qaida"
            optionFilterProp="label"
            onSearch={(val) => setSearchCourseString(val)}
            options={allCourses}
            allowClear
            notFoundContent={(
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description="No Courses"
              />
            )}
          />
        </Form.Item>
      </div>
    </div>
  );
}
