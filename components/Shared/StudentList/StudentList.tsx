/* eslint-disable max-len */
import React, { useState } from 'react';
import {
 Col, Empty, Grid, Input, Pagination, Row, Spin,
} from 'antd';
import { InfiniteData, useInfiniteQuery } from 'react-query';
import { useRouter } from 'next/router';
import StudentCard from './StudentCard';
import { getEnrolledStudents } from '../../../services/courses';
import useDebounce from '../../../utils/debounce';

const { useBreakpoint } = Grid;

function StudentList() {
  const router = useRouter();
  const screens = useBreakpoint();
  const { id }: any = router.query;
  const [pageSize, setPageSize] = useState<number>(5);
  const [take, setTake] = useState<number>(5);
  const [skip, setSkip] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [searchStudent, setSearchStudent] = useState<string | undefined>(undefined);
  const debouncedStudentSearchTerm = useDebounce(searchStudent, 300);
  const { data, isLoading, isFetching } = useInfiniteQuery(
    ['course-enrolled-students', id, skip, pageSize, debouncedStudentSearchTerm],
    () => getEnrolledStudents({
        skip,
        take,
        courseId: Number(id),
        search: debouncedStudentSearchTerm,
      }),
    {
      select: (res: InfiniteData<any>) => ({
        pages: res?.pages?.map((val) => val?.students)?.flat(),
        pageParams: res?.pages[0]?.count,
      }),
      getNextPageParam: (lastPage, allPages) => {
        const loaded = allPages?.flatMap((p) => p?.students).length;
        if (loaded < lastPage?.count) {
          return loaded; // new skip = already loaded students
        }
        return undefined; // no more pages
      },
    },
  );
  const handlePagination = (page: number, size: number) => {
    setSkip(size * (page - 1));
    setTake(size);
    setCurrentPage(page);
    setPageSize(size);
  };
  const total: any = data?.pageParams;

  return (
    <div className="w-full">
      <div className="w-full mt-6 pb-5 flex justify-between items-center">
        <h1 className="!text-[16px] !leading-[20px] !font-semibold">
          Enrolled Students (
          {total}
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
      <Spin spinning={isLoading || isFetching}>
        {data?.pages && data?.pages?.length > 0 ? (
          <div className="w-full px-[6px]">
            {!screens.xs && (
              <Row gutter={[12, 12]} className="px-6">
                <Col span={7} className="flex justify-start items-center gap-2">
                  <p className="!text-[12px] !leading-[20px] !font-bold !text-text_black_70">
                    Student Name
                  </p>
                </Col>
                <Col span={4} className="flex justify-center items-center gap-2">
                  <span className="!text-[12px] !leading-[20px] !font-bold !text-text_black_70">
                    Progress
                  </span>
                </Col>
                <Col span={3} className="flex justify-center items-center gap-2">
                  <p className="!text-[12px] !leading-[20px] !font-bold !text-text_black_70">
                    Unit
                  </p>
                </Col>
                <Col span={7} className="flex justify-center items-center gap-2">
                  <p className="!text-[12px] !leading-[20px] !font-bold !text-text_black_70">
                    Lesson
                  </p>
                </Col>
                <Col span={3} className="flex justify-end items-center gap-2">
                  <p className="!text-[12px] !leading-[20px] !font-bold !text-text_black_70">
                    View
                  </p>
                </Col>
              </Row>
            )}
            {data?.pages?.map((card) => (
              <StudentCard key={card?.id} data={card} />
            ))}
            {/* {hasNextPage && (
              <div className="flex justify-end mt-4">
                <Button
                  onClick={() => fetchNextPage()}
                  loading={isFetchingNextPage}
                  type="primary"
                  // className="!border-none !bg-transparent !text-text_color_secondary !text-[12px] !font-normal"
                  className="!text-white !font-semibold !px-6 !py-2 !shadow-md !transition-all hover:!scale-105"

                >
                  {isFetchingNextPage ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            )} */}
            <div className="flex justify-end mt-4">
              <Pagination
                current={currentPage}
                pageSize={pageSize}
                total={total}
                showSizeChanger
                showTotal={(count) => `${count} items`}
                onChange={handlePagination}
              />
            </div>
          </div>
        ) : (
          <div className="w-full">
            <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Enrolled Students" />
          </div>
        )}
      </Spin>
    </div>
  );
}

export default StudentList;
