/* eslint-disable no-restricted-globals */
import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { InfiniteData, useInfiniteQuery } from 'react-query';
import {
 Empty, message, Pagination, Spin,
} from 'antd';
import LessonQuizList from '../LessonQuizList/LessonQuizList';
// import LessonStudentsList from '../LessonStudentsList/LessonStudentsList';
import { getQuizzes } from '../../../services/quiz';

export default function LessonCoursesTeacherView() {
  const router = useRouter();
  const { id } = router.query;
  const lessonId = Number(id);
  const [take, setTake] = useState<number>(10);
  const [skip, setSkip] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [reorderedQuizzes, setReorderedQuizzes] = useState<any[]>([]);

  const { data: QuizData, isLoading } = useInfiniteQuery(
    ['get-quiz-by-lessonId', lessonId, skip, take],
    () => getQuizzes({
        lessonId,
        skip,
        take,
        pagination: 'true',
      }),
    {
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      select: (res: InfiniteData<any>) => ({
        pages: res?.pages?.map((val) => val?.quizzes)?.flat(),
        pageParams: res?.pages[0]?.count,
      }),
      enabled: !!id,
      refetchOnWindowFocus: false,
      onSuccess: (data) => {
        setReorderedQuizzes(data?.pages || []);
      },
    },
  );

  const count: any = QuizData?.pageParams ? QuizData?.pageParams : QuizData?.pages?.length;

  const handlePagination = (page: number, size: number) => {
    setSkip(size * (page - 1));
    setTake(size);
    setCurrentPage(page);
    setPageSize(size);
  };

  return (
    <div>
      <div className="flex justify-between items-center">
        <p className="text-text_color text-[16px] font-[600] leading-[20px] my-8">
          Quiz (
          {count}
          )
        </p>
      </div>
      <Spin spinning={isLoading}>
        {QuizData && QuizData?.pages?.length > 0 ? (
          <>
            <div className="flex flex-col gap-[5px] w-full">
              {reorderedQuizzes?.map((item: any) => (
                <LessonQuizList key={item?.id} {...item} />
              ))}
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
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Quizzes" />
        )}
      </Spin>
      {/* <LessonStudentsList /> */}
    </div>
  );
}
