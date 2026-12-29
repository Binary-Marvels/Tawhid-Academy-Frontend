/* eslint-disable consistent-return */
/* eslint-disable no-restricted-syntax */
import React, { useState } from 'react';
import { Empty, Pagination, Spin } from 'antd';
import { InfiniteData, useInfiniteQuery } from 'react-query';
import useDebounce from '../../utils/debounce';
import LmsCard from '../Shared/LmsCard/LmsCard';
import LmsFooter from '../Shared/LmsFooter/LmsFooter';
import useHeaderHeight from '../../hooks/useHeaderHeight';
import DemoCourseHeader from './CourseHeader';
import { getDemoCourses } from '../../services/demoCourse';

function DemoCourses() {
  const [pageSize, setPageSize] = useState<number>(10);
  const [take, setTake] = useState<number>(10);
  const [skip, setSkip] = useState<number>(0);
  const [courseId, setCourseId] = useState<number | undefined>(undefined);
  const [searchCourse, setSearchCourse] = useState<string | undefined>(undefined);
  const debouncedSearchTerm = useDebounce(searchCourse, 300);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const { headerRef, headerHeight } = useHeaderHeight();

  const { data, isLoading, isRefetching } = useInfiniteQuery(
    ['get-demo-courses', skip, take, pageSize, debouncedSearchTerm, courseId],
    () => getDemoCourses({
        skip,
        take,
        search: searchCourse,
        courseId,
      }),
    {
      select: (res: InfiniteData<any>) => ({
        pages: res?.pages?.map((val) => val?.demoCourses)?.flat(),
        pageParams: res?.pages[0]?.count,
      }),
      getNextPageParam: (lastPage) => lastPage.nextFrom,
      refetchOnWindowFocus: false,
    },
  );

  const handlePagination = (page: number, size: number) => {
    setSkip(size * (page - 1));
    setTake(size);
    setCurrentPage(page);
    setPageSize(size);
  };
  const count: any = data?.pageParams;
  const courseData: any = data?.pages;

  return (
    <div id="divWidth" className="relative w-full h-full overflow-y-hidden">
      <DemoCourseHeader
        setSearchCourse={setSearchCourse}
        searchCourse={searchCourse}
        courseId={courseId}
        setCourseId={setCourseId}
        ref={headerRef}
      />

      {isLoading || isRefetching ? (
        <Spin className="flex justify-center h-full items-center w-full relative" />
      ) : (
        <div className="w-full h-full overflow-y-hidden bg-[#FFFFFF] border rounded-[20px] relative ">
          <div
            className="w-full h-full overflow-y-auto"
            style={{ paddingTop: `${headerHeight}px` }}
          >
            {courseData?.length > 0 ? (
              <>
                <div className="p-4 min-h-[calc(100vh-618px)]">
                  <div className="flex w-full h-full justify-start items-center flex-wrap gap-[20px]">
                    {courseData?.map((item: any) => (
                      <LmsCard card={item} type="demoCourses" key={item?.id} />
                    ))}
                  </div>
                </div>
                <div className="w-full flex justify-end items-center pr-2">
                  <Pagination
                    className="mb-2 !mt-3"
                    current={currentPage}
                    pageSize={pageSize}
                    total={count}
                    showSizeChanger
                    showTotal={(total) => `${total} items`}
                    onChange={handlePagination}
                  />
                </div>
              </>
            ) : (
              <div className="p-4 min-h-[calc(100vh-658px)] flex justify-center items-center">
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Demo Courses Found!" />
              </div>
            )}
            <div className="mt-[20px]">
              <LmsFooter />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default DemoCourses;
