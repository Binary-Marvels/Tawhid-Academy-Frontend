import {
 Button, Empty, Form, Image, message, Select,
} from 'antd';
import React, { useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { AxiosError } from 'axios';
import useDebounce from '../../utils/debounce';
import { getCourses } from '../../services/courses';
import { ErrorResponse } from '../Users/UserTable.interface';

export default function SelectCourseDropdown({ initialValues }: any) {
  const [searchCourseString, setSearchCourseString] = useState<string | null>('');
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
        // createdBy: 'USER's,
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
                  {getCoursesIsLoading || getCoursesIsFetching ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            ),
          },
        ]
      : []),
  ];

  return (
    <div className="px-3 pb-3 w-full max-w-[400px] flex justify-between items-center gap-4">
      {/* Icon + Label */}
      <div className="flex items-center w-[450px] tablet:w-[260px] ">
        <Image
          src="/assets/icons/prerequisites.svg"
          alt="Prerequisites"
          width={30}
          height={30}
          preview={false}
        />
        <div className="text-[12px] font-medium">Prerequisites</div>
      </div>

      {/* Select Field */}
      <Form.Item
        name="preReqCourseId"
        initialValue={initialValues?.preReqCourseId && Number(initialValues?.preReqCourseId)}
        className="m-0 w-full"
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
          className="!min-w-[150px] h-full difficultySelectDropdown"
          notFoundContent={<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Courses" />}
        />
      </Form.Item>
    </div>
  );
}
