/* eslint-disable max-len */
import React from 'react';
import {
 Button, Col, Empty, Grid, Row, Spin,
} from 'antd';
import { InfiniteData, useInfiniteQuery } from 'react-query';
import { useRouter } from 'next/router';
import LessonStudentCard from './StudentCard';
import { getLessonStudentsProgress } from '../../../services/lesson';

const { useBreakpoint } = Grid;

function LessonStudentsProgressList() {
  const router = useRouter();
  const screens = useBreakpoint();
  const { id }: any = router.query;
  const {
 data, isLoading, isFetching, fetchNextPage, hasNextPage, isFetchingNextPage,
} = useInfiniteQuery(
      ['lesson-students-progress', id],
      ({ pageParam = 0 }) => getLessonStudentsProgress({ skip: pageParam, take: 10, lessonId: Number(id) }),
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
          return undefined;
        },
        enabled: !!id,
      },
    );

  return (
    <div className="w-full">
      <div className="w-full pb-5">
        <h1 className="!text-[16px] !leading-[20px] !font-semibold">Students Progress</h1>
      </div>

      <Spin spinning={isLoading || isFetching}>
        {data?.pages && data?.pages?.length > 0 ? (
          <div className="w-full px-[6px]">
            {!screens.xs && (
              <Row gutter={[12, 12]} className="px-6">
                <Col span={8} className="flex justify-start items-center gap-2">
                  <p className="!text-[12px] !leading-[20px] !font-bold !text-text_black_70">
                    Student Name
                  </p>
                </Col>
                <Col span={4} className="flex justify-center items-center gap-2">
                  <span className="!text-[12px] !leading-[20px] !font-bold !text-text_black_70">
                    Progress
                  </span>
                </Col>
                <Col span={5} className="flex justify-center items-center gap-2">
                  <p className="!text-[12px] !leading-[20px] !font-bold !text-text_black_70">
                    Slides
                  </p>
                </Col>
                <Col span={3} className="flex justify-center items-center gap-2">
                  <p className="!text-[12px] !leading-[20px] !font-bold !text-text_black_70">
                    Quiz
                  </p>
                </Col>
                <Col span={4} className="flex justify-center items-center gap-2">
                  <p className="!text-[12px] !leading-[20px] !font-bold !text-text_black_70">
                    View
                  </p>
                </Col>
              </Row>
            )}
            {data?.pages?.map((card) => (
              <LessonStudentCard key={card?.id} data={card} />
            ))}
            {hasNextPage && (
              <div className="flex justify-end mt-4">
                <Button
                  onClick={() => fetchNextPage()}
                  loading={isFetchingNextPage}
                  className="!border-none !bg-transparent !text-text_color_secondary !text-[12px] !font-normal"
                >
                  {isFetchingNextPage ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            )}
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

export default LessonStudentsProgressList;
