/* eslint-disable react/require-default-props */
import {
 Empty, message, Pagination, Spin,
} from 'antd';
import React, { useCallback, useMemo, useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import moment from 'moment-timezone';
import { getUsersFeedback } from '../../services/rating';

interface RatingQuestionsListProps {
  studentId?: number | null | undefined;
  startDate?: any;
  endDate?: any;
  defaultPageSize?: number;
}

function SystemFeedbackList({
  studentId,
  startDate,
  endDate,
  defaultPageSize = 10,
}: RatingQuestionsListProps) {
  const [take, setTake] = useState<number>(10);
  const [skip, setSkip] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  const { data, isLoading } = useInfiniteQuery(
    ['get-users-feedback', skip, pageSize, studentId, startDate, endDate],
    () => getUsersFeedback({
        skip,
        take,
        userId: studentId,
        startDate,
        endDate,
      }),
    {
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: true,
      refetchOnReconnect: false,
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
      select: (res) => ({
        pages: res?.pages?.map((val) => val?.data)?.flat(),
        pageParams: res?.pages[0]?.count,
      }),
    },
  );

  const flattenedData = data?.pages || [];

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

  const RATINGS = [
    { emoji: '😔', label: 'Bad', value: 'BAD' },
    { emoji: '😊', label: 'Good', value: 'GOOD' },
    { emoji: '😍', label: 'Love it', value: 'LOVE_IT' },
  ];

  return (
    <div className="bg-gray-50 py-6 px-4 sm:px-6 lg:px-8 min-h-[400px]">
      <Spin spinning={isLoading} tip="Loading feedback...">
        {count > 0 ? (
          <div className="space-y-4">
            {flattenedData?.map((user: any, index: number) => {
              const userRating = RATINGS.find((r) => r.value === user?.type);

              // Alternating row backgrounds
              const rowBg = index % 2 === 0 ? 'bg-[#FDF3DC]' : 'bg-[#F3F3F8]';
              const avatarBg = '#F1AB16'; // main app color

              // Dynamic rating badge colors
              let badgeBg = 'bg-gray-200';
              let badgeText = 'text-gray-800';
              if (userRating?.value === 'BAD') {
                badgeBg = 'bg-[#FFCDD2]';
                badgeText = 'text-[#C62828]';
              } else if (userRating?.value === 'GOOD') {
                badgeBg = 'bg-[#B2DFDB]';
                badgeText = 'text-[#F1AB16]';
              } else if (userRating?.value === 'LOVE_IT') {
                badgeBg = 'bg-[#E1BEE7]';
                badgeText = 'text-[#6A1B9A]';
              }

              return (
                <div
                  key={user?.id}
                  className={`${rowBg} rounded-lg shadow-sm hover:shadow-md transition-all duration-200 px-5 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-start space-x-4 mb-2 sm:mb-0">
                      <div
                        className="text-white aspect-square w-10 h-10 rounded-full flex items-center justify-center font-semibold text-base"
                        style={{ backgroundColor: avatarBg }}
                      >
                        {user?.User?.username?.charAt(0).toUpperCase()}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-medium text-gray-900">
                          {user?.User?.Student?.firstName}
                          {' '}
                          {user?.User?.Student?.lastName}
                        </span>
                        <p className="text-gray-600 text-sm">
                          {user?.comment || 'No comment provided'}
                        </p>
                      </div>
                    </div>
                    <div className="">
                      <p className="text-[11px] text-[#83899F] text-right mt-1">
                        {moment(user?.createdAt).format('MM/DD/YYYY')}
                      </p>
                    </div>
                  </div>
                  {userRating && (
                    <div className="flex items-center space-x-2 mt-2 sm:mt-0">
                      <span className="text-xl">{userRating.emoji}</span>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-semibold uppercase tracking-wide ${badgeBg} ${badgeText}`}
                      >
                        {userRating.label}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          !isLoading && (
            <div className="flex justify-center items-center h-60">
              <Empty description="No Feedback Yet" image={Empty.PRESENTED_IMAGE_SIMPLE} />
            </div>
          )
        )}

        {count > 0 && (
          <div className="w-full flex justify-end mt-4">
            <Pagination
              current={currentPage}
              pageSize={pageSize}
              defaultPageSize={defaultPageSize}
              total={count}
              showSizeChanger
              showTotal={(total) => `${total} items`}
              onChange={handlePagination}
              className="ant-pagination-rounded !mt-2"
            />
          </div>
        )}
      </Spin>
    </div>
  );
}

export default SystemFeedbackList;
