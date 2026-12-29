/* eslint-disable no-restricted-syntax */
/* eslint-disable consistent-return */
import React, { useEffect, useState } from 'react';
import {
 Empty, message, Pagination, Spin,
} from 'antd';
import { useInfiniteQuery } from 'react-query';
import LessonHeader from './LessonHeader/LessonHeader';
import { getLessonsByFilters } from '../../services/lesson';
import LmsCard from '../Shared/LmsCard/LmsCard';
import LmsFooter from '../Shared/LmsFooter/LmsFooter';
import useDebounce from '../../utils/debounce';
import useHeaderHeight from '../../hooks/useHeaderHeight';

function Lessons() {
  const [pageSize, setPageSize] = useState<number>(10);
  const [take, setTake] = useState<number>(10);
  const [skip, setSkip] = useState<number>(0);
  const [subjectId, setSubjectId] = useState<number | undefined>(undefined);
  const [courseId, setCourseId] = useState<number | undefined>(undefined);
  const [unitId, setUnitId] = useState<number | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [searchlesson, setSearchlesson] = useState<string | undefined>(undefined);
  const debouncedSubjSearchTerm = useDebounce(searchlesson, 300);
  const { headerRef, headerHeight } = useHeaderHeight();
  const [calWidth, setCalWidth] = useState<number>(100);

  useEffect(() => {
    const divWidth = document.getElementById('divWidth');

    if (divWidth instanceof Element) {
      const resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width } = entry.contentRect;
          setCalWidth(width);
        }
      });

      resizeObserver.observe(divWidth);

      // cleanup
      return () => {
        resizeObserver.disconnect();
      };
    }
  }, []);

  const {
    data: lessonData,
    isLoading: lessonLoading,
    isRefetching,
  } = useInfiniteQuery(
    ['get-all-lessons', skip, pageSize, subjectId, courseId, unitId, debouncedSubjSearchTerm],
    () => getLessonsByFilters({
        skip,
        take,
        subjectId,
        courseId,
        unitId,
        search: debouncedSubjSearchTerm,
      }),
    {
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
      select: (res) => ({
        pages: res?.pages?.map((val) => val?.data)?.flat(),
        pageParams: res?.pages[0]?.count,
      }),
    },
  );

  const flattenedLessonData = lessonData?.pages || [];
  const totalItems = typeof lessonData?.pageParams === 'number' ? lessonData.pageParams : 0;

  useEffect(() => {
    const calc = Math.floor(calWidth / 275);
    if (calWidth > 564) {
      if (calc === 6) {
        setTake(18);
        setPageSize(18);
      } else if (calc === 5) {
        setTake(15);
        setPageSize(15);
      } else if (calc === 4) {
        setTake(12);
        setPageSize(12);
      } else if (calc === 3) {
        setTake(9);
        setPageSize(9);
      } else if (calc === 2) {
        setTake(10);
        setPageSize(10);
      }
    }
  }, [calWidth]);

  const handlePagination = (page: number, size: number) => {
    setSkip(size * (page - 1));
    setTake(size);
    setCurrentPage(page);
    setPageSize(size);
  };

  return (
    <div id="divWidth" className="relative w-full h-full overflow-y-hidden">
      <LessonHeader
        unitId={unitId}
        setUnitId={setUnitId}
        courseId={courseId}
        setCourseId={setCourseId}
        setSubjectId={setSubjectId}
        subjectId={subjectId}
        searchlesson={searchlesson}
        setSearchlesson={setSearchlesson}
        ref={headerRef}
      />

      {lessonLoading || isRefetching ? (
        <Spin className="flex justify-center h-full items-center w-full relative" />
      ) : (
        <div className="w-full h-full overflow-y-hidden bg-[#FFFFFF] border rounded-[20px] relative ">
          <div
            className="w-full h-full overflow-y-auto"
            style={{ paddingTop: `${headerHeight}px` }}
          >
            {flattenedLessonData?.length > 0 ? (
              <>
                <div className="p-4 min-h-[calc(100vh-618px)]">
                  <div className="flex w-full h-full justify-start items-center flex-wrap gap-[20px]">
                    {flattenedLessonData?.map((item: any) => (
                      <LmsCard card={item} type="lesson" key={item?.id} />
                    ))}
                  </div>
                </div>
                <div className="w-full flex justify-end items-center pr-2">
                  <Pagination
                    className="mb-2 !mt-3"
                    current={currentPage}
                    pageSize={pageSize}
                    total={totalItems}
                    showSizeChanger
                    showTotal={(total) => `${total} items`}
                    onChange={handlePagination}
                  />
                </div>
              </>
            ) : (
              <div className="p-4 min-h-[calc(100vh-658px)] flex justify-center items-center">
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Lessons Found!" />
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

export default Lessons;
