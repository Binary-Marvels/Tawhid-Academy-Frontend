/* eslint-disable no-restricted-syntax */
/* eslint-disable consistent-return */
import React, { useEffect, useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import {
 Empty, message, Pagination, Spin,
} from 'antd';
import QuizCardInfo from './QuizCardInfo/QuizCardInfo';
import QuizCardHeader from './QuizCardHeader/QuizCardHeader';
import { getQuizzes } from '../../services/quiz';
import useDebounce from '../../utils/debounce';
import LmsFooter from '../Shared/LmsFooter/LmsFooter';
import useHeaderHeight from '../../hooks/useHeaderHeight';

function QuizCard() {
  const [pageSize, setPageSize] = useState<number>(10);
  const [take, setTake] = useState<number>(10);
  const [skip, setSkip] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [courseId, setCourseId] = useState<number>();
  const [unitId, setUnitId] = useState<number>();
  const [lessonId, setLesson] = useState<number>();
  const [searchQuiz, setSearchQuiz] = useState<string>('');
  const debouncedSearchTerm = useDebounce(searchQuiz, 300);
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

  const { data, isLoading } = useInfiniteQuery(
    ['get-all-quizzes', courseId, unitId, lessonId, debouncedSearchTerm, skip, take, pageSize],
    () => getQuizzes({
        courseId,
        unitId,
        lessonId,
        search: debouncedSearchTerm,
        skip,
        take,
      }),
    {
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
    },
  );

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

  const count: any = data?.pages[0]?.count;

  const flattenedQuizzes: any = data?.pages?.flatMap((page: any) => page?.quizzes || []);

  return (
    <div id="divWidth" className="relative w-full h-full overflow-y-hidden rounded-[20px]">
      <QuizCardHeader
        courseId={courseId}
        unitId={unitId}
        lessonId={lessonId}
        setCourseId={setCourseId}
        setUnitId={setUnitId}
        setLesson={setLesson}
        searchQuiz={searchQuiz}
        setSearchQuiz={setSearchQuiz}
        ref={headerRef}
      />
      {isLoading ? (
        <Spin className="flex justify-center h-full items-center w-full relative" />
      ) : (
        <div className="w-full h-full overflow-y-hidden bg-[#FFFFFF] border relative">
          <div
            className="w-full h-full overflow-y-auto"
            style={{ paddingTop: `${headerHeight}px` }}
          >
            {flattenedQuizzes?.length > 0 ? (
              <>
                <QuizCardInfo data={flattenedQuizzes} />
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
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Quiz Found!" />
              </div>
            )}
            <div>
              <LmsFooter />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default QuizCard;
