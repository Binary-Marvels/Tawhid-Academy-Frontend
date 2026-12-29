import {
 Button, Select, Image, message, Empty, Input,
} from 'antd';
import { useRouter } from 'next/router';
import React, { forwardRef, useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import { AxiosError } from 'axios';
import useDebounce from '../../utils/debounce';
import { getSubjects } from '../../services/subjects';
import { ErrorResponse } from '../Users/UserTable.interface';
import { CourseHeaderProps } from '../../interface/lms.interface';
import StudentFilter from '../LogHistoryTable/StudentFilter';

const CourseHeader = forwardRef<HTMLDivElement, CourseHeaderProps>(
  ({
 setSelectedSubjectId, searchCourse, setSearchCourse, setStudentUserId,
}, ref) => {
    const router = useRouter();
    const raw = localStorage.getItem('toheeda-academy') as any;
    const parsedDataUser = JSON.parse(raw);
    const userRole = parsedDataUser?.User?.role;
    const [searchSubject, setSearchSubject] = useState<string | null>('');
    const debouncedSubjSearchTerm = useDebounce(searchSubject, 300);
    const {
      data: getSubjectsData,
      isLoading: getSubjectsIsLoading,
      isFetching: getSubjectsIsFetching,
      hasNextPage: getSubjectsHasNextPage,
      fetchNextPage: getSubjectsFetchNextPage,
    } = useInfiniteQuery(
      ['getAllSubjects', debouncedSubjSearchTerm],
      ({ pageParam = 0 }) => getSubjects({
          skip: pageParam,
          take: 10,
          search: debouncedSubjSearchTerm,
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

    const handleLoadMoreOption = (event: any) => {
      event.stopPropagation();
      if (getSubjectsHasNextPage) {
        getSubjectsFetchNextPage();
      }
    };

    const allSubjects: any[] = [
      ...(getSubjectsData?.pages?.flatMap((page: any) => page?.subjects?.map((subj: any) => ({
          label: `${subj?.title}`,
          value: subj?.id,
        }))) || []),
      ...(getSubjectsHasNextPage
        ? [
            {
              key: 'loadMore',
              label: (
                <div className="flex justify-start items-start w-full">
                  <Button
                    type="link"
                    disabled={getSubjectsIsLoading || getSubjectsIsFetching}
                    onClick={(event) => handleLoadMoreOption(event)}
                    className="w-full"
                  >
                    {getSubjectsIsLoading || getSubjectsIsFetching ? 'Loading...' : 'Load More'}
                  </Button>
                </div>
              ),
            },
          ]
        : []),
    ];
    const handleSubjectChange = (value: number) => {
      setSelectedSubjectId(value);
      setSearchCourse('');
      setSearchSubject('');
    };

    const handleStudentChange = (value:any) => {
     setStudentUserId(value?.id);
    };

    return (
      <div
        ref={ref}
        className="h-auto w-full max-w-full flex flex-col bg-[#F7F8FA] items-center rounded-tl-[20px] rounded-tr-[20px] absolute z-[1] p-4 md:px-6 lg:px-8"
      >
        <div className="w-full flex items-center justify-between">
          <div className="flex gap-3 items-center">
            <div className="bg-white h-[40px] w-[40px] rounded-[5px] flex items-center justify-center p-1.5">
              <Image src="/assets/icons/lmsHeader.png" preview={false} />
            </div>
            <p className="text-primary_color font-roboto font-bold text-[15px] leading-[25px]">
              Course
            </p>
          </div>
          <div className="w-full flex items-center justify-end gap-2">
            <div className="w-full gap-2 flex-wrap justify-end items-center maxTabletlg:hidden flex">
              <Input
                className="customSelect w-full max-w-[200px] p-[10px] h-[40px] pr-[1px] bg-white rounded-[30px] !border-none"
                placeholder="Search Course"
                value={searchCourse}
                onChange={(e) => setSearchCourse(e?.target?.value)}
                allowClear
              />
              <Select
                className="customSelect w-full max-w-[200px] p-[10px] h-[40px] pr-[1px] bg-white rounded-[30px] !border-none"
                placeholder="Select Subject"
                optionFilterProp="label"
                onSearch={(val) => setSearchSubject(val)}
                options={allSubjects}
                showSearch
                allowClear
                onChange={handleSubjectChange}
                notFoundContent={
                  <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Subjects" />
                }
              />
              <div className="w-full max-w-[200px] ">
                <StudentFilter onChange={handleStudentChange} rounded />
              </div>
            </div>

            {(userRole === 'ADMIN' || userRole === 'LMS_MANAGER') && (
              <Button
                className="!bg-primary_color hover:!bg-primary_color !text-white py-2 px-4 rounded-[20px] border-transparent flex items-center h-[40px] min-w-[50px] sm:min-w-[90px] md:min-w-[133px] justify-center font-bold leading-[20px] text-[12px]"
                onClick={() => router.push('/courses/add-course')}
              >
                Add new Course
              </Button>
            )}
          </div>
        </div>
        <div className="w-full gap-2 flex-wrap items-center pt-4 maxTabletlg:flex hidden">
          <Input
            className="customSelect w-full max-w-[200px] p-[10px] h-[40px] pr-[1px] bg-white rounded-[30px] !border-none"
            placeholder="Search Course"
            value={searchCourse}
            onChange={(e) => setSearchCourse(e?.target?.value)}
            allowClear
          />
          <Select
            className="customSelect w-full max-w-[200px] p-[10px] h-[40px] pr-[1px] bg-white rounded-[30px] !border-none"
            placeholder="Select Subject"
            optionFilterProp="label"
            onSearch={(val) => setSearchSubject(val)}
            options={allSubjects}
            showSearch
            allowClear
            onChange={handleSubjectChange}
            notFoundContent={
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Subjects" />
            }
          />
          <div className="w-full max-w-[200px] ">
            <StudentFilter onChange={handleStudentChange} rounded />
          </div>

        </div>
      </div>
    );
  },
);
CourseHeader.displayName = 'CourseHeader';

export default CourseHeader;
