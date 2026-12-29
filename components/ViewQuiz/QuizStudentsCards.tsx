import {
 Col, Empty, message, Pagination, Row, Spin,
} from 'antd';
import React, { useState } from 'react';
import { InfiniteData, useInfiniteQuery } from 'react-query';
import { useRouter } from 'next/router';
import QuizStudentsCard from './QuizStudentsCard';
import QuizStudentSelect from './QuizStudentSelect';
import { getQuizStudents } from '../../services/quiz';

function QuizStudentsCards() {
  const router = useRouter();
  const { id }: any = router.query;
  const [take, setTake] = useState<number>(10);
  const [skip, setSkip] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const { data, isLoading }: any = useInfiniteQuery(
    ['get-quiz-students', skip, take],
    () => getQuizStudents({
        skip,
        take,
        quizId: id,
      }),
    {
      enabled: !!id,
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      select: (res: InfiniteData<any>) => ({
        pages: res?.pages?.map((val) => val?.quizAttempts)?.flat(),
        pageParams: res?.pages[0]?.count,
      }),
    },
  );

  const handlePagination = (page: number, size: number) => {
    setSkip(size * (page - 1));
    setTake(size);
    setCurrentPage(page);
    setPageSize(size);
  };

  return (
    <div className="w-full">
      <div className="w-full pb-5">
        <h1 className="!text-[16px] !leading-[20px] !font-semibold">Students</h1>
      </div>
      <QuizStudentSelect />
      <div className="w-full">
        <Row gutter={[12, 12]} className="px-6">
          <Col span={8} className="flex justify-start items-center gap-2">
            <p className="!text-[12px] !leading-[20px] !font-bold !text-text_black_70">
              Student Name
            </p>
          </Col>
          <Col span={4} className="flex justify-center items-center gap-2">
            <span className="!text-[12px] !leading-[20px] !font-bold !text-text_black_70">
              Quiz Result
            </span>
          </Col>

          <Col span={5} className="flex justify-center items-center gap-2">
            <p className="!text-[12px] !leading-[20px] !font-bold !text-text_black_70">
              Lesson/Unit
            </p>
          </Col>
          <Col span={4} className="flex justify-center items-center gap-2">
            <p className="!text-[12px] !leading-[20px] !font-bold !text-text_black_70">View</p>
          </Col>
          <Col span={3} className="flex justify-center items-center gap-2">
            <p className="!text-[12px] !leading-[20px] !font-bold !text-text_black_70">Quiz</p>
          </Col>
        </Row>
        <Spin spinning={isLoading}>
          {data?.pages?.length > 0
            && data?.pages?.map((card: any) => <QuizStudentsCard key={card?.id} cardData={card} />)}
          {data?.pages?.length === 0 && (
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Students Found" />
          )}
        </Spin>
        {data?.pages?.length > 0 && (
          <div className="w-full flex justify-end items-center pr-2">
            <Pagination
              className="mb-2 !mt-3"
              current={currentPage}
              pageSize={pageSize}
              total={data?.pageParams}
              showSizeChanger
              showTotal={(total) => `${total} items`}
              onChange={handlePagination}
            />
          </div>
        )}
      </div>
    </div>
  );
}

export default QuizStudentsCards;
