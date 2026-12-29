import {
 Col, Grid, message, Pagination, Row, Spin,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import AssessmentAttemptedCard from './AssessmentAttemptedCard';
import { fetchSubmittedAssessments } from '../../../services/demoCourse';
import useStudentStore from '../../../store/studentStore';

const { useBreakpoint } = Grid;

function AttemptedAssessmentList({
  startDate,
  endDate,
  studentId,
  teacherId,
  agentId,
  courseId,
}: {
  startDate: any;
  endDate: any;
  studentId: number;
  teacherId: number;
  agentId: number;
  courseId: number;
}) {
  const screens = useBreakpoint();
  const setStudentReportsRefetch = useStudentStore((state: any) => state.setStudentReportsRefetch);
  const [pageSize, setPageSize] = useState<number>(10);
  const [take, setTake] = useState<number>(10);
  const [skip, setSkip] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const {
    data: submittedAssessments,
    isLoading: lessonLoading,
    isRefetching,
    refetch,
  } = useInfiniteQuery(
    [
      'submitted-Assessments',
      skip,
      pageSize,
      studentId,
      teacherId,
      agentId,
      startDate,
      courseId,
      endDate,
    ],
    () => fetchSubmittedAssessments({
        skip,
        take,
        endDate,
        studentId,
        teacherId,
        agentId,
        courseId,
        startDate,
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
          pages: res?.pages?.map((val) => val?.assessment)?.flat(),
          pageParams: res?.pages[0]?.count,
        }),
    },
  );

  useEffect(() => {
    setStudentReportsRefetch(refetch);
    return () => setStudentReportsRefetch(null); // cleanup on unmount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refetch]);

  // eslint-disable-next-line no-console

  const totalItems = typeof submittedAssessments?.pageParams === 'number' ? submittedAssessments.pageParams : 0;
  const handlePagination = (page: number, size: number) => {
    setSkip(size * (page - 1));
    setTake(size);
    setCurrentPage(page);
    setPageSize(size);
  };

  return (
    <div>
      <div className="w-full overflow-hidden">
        {isRefetching || lessonLoading ? (
          <Spin className="flex justify-center h-full items-center w-full relative" />
        ) : (
          <div className="overflow-x-scroll scrollbar-thin tablet:h-auto">
            <div className="min-w-[1100px]">
              <Row gutter={[12, 12]} className="px-5">
                <Col span={4}>
                  <div className="flex justify-start items-center gap-2 w-full">
                    <p className="!text-[12px] !leading-[20px] !font-bold !text-text_black_70">
                      Student Name
                    </p>
                  </div>
                </Col>
                <Col span={3}>
                  <div className="flex justify-center items-center gap-2 w-full">
                    <p className="!text-[12px] !leading-[20px] !font-bold !text-text_black_70">
                      Teacher Name
                    </p>
                  </div>
                </Col>
                <Col span={3}>
                  <div className="flex justify-center items-center gap-2 w-full">
                    <p className="!text-[12px] !leading-[20px] !font-bold !text-text_black_70">
                      Demo Course
                    </p>
                  </div>
                </Col>
                <Col span={3}>
                  <div className="flex justify-center items-center gap-2 w-full">
                    <p className="!text-[12px] !leading-[20px] !font-bold !text-text_black_70">
                      Demo Creator
                    </p>
                  </div>
                </Col>
                <Col span={4}>
                  <div className="flex justify-center items-center gap-2 w-full">
                    <p className="!text-[12px] !leading-[20px] !font-bold !text-text_black_70">
                      Submitted Date
                    </p>
                  </div>
                </Col>
                <Col span={4}>
                  <div className="flex justify-center items-center gap-2 w-full">
                    <p className="!text-[12px] !leading-[20px] !font-bold !text-text_black_70">
                      Date / Time
                    </p>
                  </div>
                </Col>
                <Col span={3}>
                  <div className="flex justify-center items-center gap-2 w-full">
                    <p className="!text-[12px] !leading-[20px] !font-bold !text-text_black_70">
                      Action
                    </p>
                  </div>
                </Col>
              </Row>
              <div className={`${screens.md && 'mt-1 py-2'} px-2 w-full h-auto overflow-y-auto`}>
                {Array.isArray(submittedAssessments?.pages)
                  && submittedAssessments?.pages?.map((data, index) => (
                    <AssessmentAttemptedCard index={index} cardData={data} />
                  ))}
              </div>
            </div>
          </div>
        )}
        {/* {count > 0 && ( */}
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
        {/* )} */}
      </div>
    </div>
  );
}

export default AttemptedAssessmentList;
