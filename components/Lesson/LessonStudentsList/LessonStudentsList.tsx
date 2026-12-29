import {
 Col, Empty, Grid, Input, message, Pagination, Row, Spin,
} from 'antd';
import { useRouter } from 'next/router';
import React, { useCallback, useMemo, useState } from 'react';
import { InfiniteData, useInfiniteQuery } from 'react-query';
import { getLessonStudents } from '../../../services/lesson';
import LessonStudentListCard from './LessonStudentListCard';
import useDebounce from '../../../utils/debounce';

const { useBreakpoint } = Grid;

export default function LessonStudentsList() {
  const router = useRouter();
  const { id } = router.query;
  const screens = useBreakpoint();
  const [take, setTake] = useState<number>(5);
  const [skip, setSkip] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(5);
const [searchStudent, setSearchStudent] = useState<string | undefined>(
    undefined,
  );
  const debouncedStudentSearchTerm = useDebounce(searchStudent, 300);
  const { data, isLoading } = useInfiniteQuery(
    ['get-lesson-students', id, skip, take, debouncedStudentSearchTerm],
    () => getLessonStudents({
 id, skip, take, search: debouncedStudentSearchTerm,
}),
    {
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      select: (res: InfiniteData<any>) => ({
        pages: res?.pages?.flatMap((page) => page?.data || []),
        pageParams: res?.pages[0]?.count ?? 0,
      }),
      enabled: !!id,
    },
  );

  const handlePagination = useCallback((page: number, size: number) => {
    setSkip(size * (page - 1));
    setTake(size);
    setCurrentPage(page);
    setPageSize(size);
  }, []);

  const count: any = useMemo(
    () => (data?.pageParams ? data?.pageParams : data?.pages?.length),
    [data],
  );

  return (
    <div className="mt-8">
      <div className="w-full pb-5 flex justify-between items-center">
        <h1 className="!text-[16px] !leading-[20px] !font-semibold">
          Students (
          {count}
          )
        </h1>
        <Input
          className="w-full max-w-[200px] p-[10px] h-[40px] pr-[1px] bg-white rounded-[30px] !"
          placeholder="Search Student"
          value={searchStudent}
          onChange={(e) => {
    const { value } = e.target;
    setSearchStudent(value);
    setSkip(0); // reset skip when searching
    setCurrentPage(1); // optional: reset pagination UI
  }}
          allowClear
        />
      </div>
      {/* Header */}
      {!screens.xs && (
        <Row className="px-5 py-2 text-[12px] font-[700] leading-[20px] text-[#000] opacity-70">
          <Col span={8}>Student Name</Col>
          <Col span={4} className="text-center">
            Quiz Result
          </Col>
          <Col span={6} className="text-center">
            Quiz
          </Col>
          <Col span={6} className="text-center">
            Action
          </Col>
        </Row>
      )}

      {/* Rows */}
      <Spin spinning={isLoading}>
        {count > 0 ? (
          data?.pages?.map((student) => (
            <div className="w-full px-[6px]">
              <LessonStudentListCard key={student?.id} student={student} />
            </div>
          ))
        ) : (
          <Empty description="No Students" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        )}
        {count > 0 && (
          <div className="w-full flex justify-end items-center pr-2">
            <Pagination
              className="!mt-2"
              current={currentPage}
              pageSize={pageSize}
              total={count}
              showSizeChanger
              showTotal={(total) => `${total} items`}
              onChange={handlePagination}
            />
          </div>
        )}
      </Spin>
    </div>
  );
}
