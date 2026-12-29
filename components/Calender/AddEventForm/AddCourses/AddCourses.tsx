import { Button, Image, message } from 'antd';
import React, { useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { AxiosError } from 'axios';
import { getSlotCourses } from '../../../../services/courses';
import useDebounce from '../../../../utils/debounce';
import { ErrorResponse } from '../../../Users/UserTable.interface';
import { Courses } from '../AddEventInterface';
import { useStore } from '../../../../store/store';
import CourseSelector from '../CourseSelector/CourseSelector';

function AddCourses({
  courseHandle,
  teacherId,
  studentId,
  slotType,
}: {
  courseHandle: boolean;
  teacherId: number | undefined;
  studentId: number | null;
  slotType: string | null;
}) {
  const [searchCourseString, setSearchCourseString] = useState<string | null>('');
  const debouncedSearchCourseTerm = useDebounce(searchCourseString, 300);
  const nextSlotsData = useStore((state: any) => state.nextSlotsData);

  const {
    data, isLoading, isFetching, hasNextPage, fetchNextPage,
  } = useInfiniteQuery(
    ['get-all-slots-courses', debouncedSearchCourseTerm, teacherId, studentId],
    ({ pageParam = 0 }) => getSlotCourses({
      skip: pageParam,
      take: 10,
      search: debouncedSearchCourseTerm,
      teacherId,
      studentId,
      slotType,
      isMushaf: 'true',
    }),
    {
      onError: (err: AxiosError<ErrorResponse>) => {
        message.error({
          content: err?.response?.data?.message,
        });
      },
      keepPreviousData: true,
      getNextPageParam: (lastPage) => lastPage.nextFrom,
      enabled: !!slotType && !!teacherId && studentId !== null,
    },
  );

  const handleLoadMoreCoursesOption = (event: any) => {
    event.stopPropagation();
    if (hasNextPage) {
      fetchNextPage();
    }
  };

  const courses: any[] = [
    ...(data?.pages?.flatMap((page: any) => page?.courses?.map((course: Courses) => {
        let value: string;
        if (course?.mushafId) {
          value = `mushaf-${course.mushafId}`;
        } else if (course?.courseId) {
          value = `course-${course.courseId}`;
        } else {
          value = `demoCourse-${course?.demoCourseId}`;
        }

        return {
          label: `${course?.title}`,
          value,
          key: course?.courseId ?? course?.demoCourseId ?? course?.mushafId,
        };
      })) || []),
    ...(hasNextPage
      ? [
        {
          key: 'loadMore',
          label: (
            <div className="flex justify-start items-start w-full">
              <Button
                type="link"
                disabled={isLoading || isFetching}
                onClick={(event) => handleLoadMoreCoursesOption(event)}
                className="w-full"
              >
                {isLoading || isFetching ? 'Loading...' : 'Load More'}
              </Button>
            </div>
          ),
        },
      ]
      : []),
  ];

  const handleChange = (value: any) => {
    setSearchCourseString(value);
  };

  return (
    <div className="w-full">
      {courseHandle && (
        <div
          className="flex justify-center items-center w-full px-[20px] py-[10px] "
          style={{ borderBottom: '2px solid  #F5F6F7' }}
        >
          <div className="flex justify-center items-center w-[30px] h-[30px]">
            <Image
              src="/assets/icons/course.svg"
              alt="img"
              preview={false}
              width={30}
              height={30}
            />
          </div>
          {/* <SharedSelector
            options={courses}
            disabled={false}
            name="course"
            onChange={handleChange}
            require={courseHandle}
            placeholder="Course"
            defaultValue={
              nextSlotsData?.course
                ? String(nextSlotsData.course.id)
                : undefined
            }
          /> */}
          <CourseSelector
            options={courses}
            disabled={nextSlotsData}
            name="course"
            onChange={handleChange}
            require={courseHandle}
            placeholder="Course"
            defaultValue={
              nextSlotsData?.course
                ? {
                  label: nextSlotsData?.course?.title,
                  value: String(nextSlotsData?.course?.id),
                }
                : undefined
            }
          />
        </div>
      )}
    </div>
  );
}

export default AddCourses;
