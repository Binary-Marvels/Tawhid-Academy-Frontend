import React, { useEffect, useMemo, useState } from 'react';
import {
 Empty, message, Pagination, Spin,
} from 'antd';
import { useInfiniteQuery } from 'react-query';
import { useRouter } from 'next/router';
import { getALLRatings, getRatings } from '../../services/ratings';
import useTeacherStore from '../../store/teacherStore';
import RatingCard from './RatingCard';
import RatingDetailModal from './RatingDetailModal';

function StudentsFeedbackList() {
  const router = useRouter();
  const { teacher } = router.query;
  // opened from a "new review" notification: that review's id
  const linkedRatingId = Number(router.query.ratingId) || null;
  const { selectedTeacherId } = useTeacherStore();
  const [pageSize, setPageSize] = useState<number>(10);
  const [skip, setSkip] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [selectedRatingId, setSelectedRatingId] = useState<number | string | null>(null);

  useEffect(() => {
    setSkip(0);
    setCurrentPage(1);
  }, [selectedTeacherId]);

  const isTeacherReady = teacher !== undefined && teacher !== null;

  const {
    data, isLoading, isRefetching, refetch,
  } = useInfiniteQuery(
    ['get-ratings', selectedTeacherId, teacher, skip, pageSize],
    () => {
      const payload = {
        toUserId: selectedTeacherId,
        skip,
        take: pageSize,
      };

      return teacher === 'true' ? getRatings(payload) : getALLRatings(payload);
    },
    {
      enabled: isTeacherReady,
      getNextPageParam: (lastPage, allPages) => {
        if (!lastPage?.data?.length) return undefined;

        return allPages.length * pageSize;
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      staleTime: 0,
      cacheTime: 0,
      keepPreviousData: false,
      refetchOnWindowFocus: true,
      refetchOnMount: true,
    },
  );

  const allRatings = useMemo<any[]>(
    () => data?.pages?.flatMap(
        (page: any) => page?.ratings || page?.data || (Array.isArray(page) ? page : []),
      ) || [],
    [data],
  );

  const count = useMemo<number>(
    () => data?.pages?.[0]?.count || allRatings.length,
    [data, allRatings.length],
  );

  // a review linked from a notification: open its detail, and scroll to its card
  // (highlighted) when it is on this page
  useEffect(() => {
    if (linkedRatingId) setSelectedRatingId(linkedRatingId);
  }, [linkedRatingId]);
  const isLinkedOnPage = allRatings.some((rating: any) => rating?.id === linkedRatingId);
  useEffect(() => {
    if (isLinkedOnPage) {
      document.getElementById(`rating-${linkedRatingId}`)?.scrollIntoView({ block: 'center' });
    }
  }, [isLinkedOnPage, linkedRatingId]);
  const closeDetail = () => {
    setSelectedRatingId(null);
    // so a reload does not open it again; not through the router, which would
    // reload the page (useAuth hides the page on every route change)
    if (linkedRatingId) {
      const url = new URL(window.location.href);
      url.searchParams.delete('ratingId');
      const as = `${url.pathname}${url.search}`;
      window.history.replaceState({ ...window.history.state, as, url: as }, '', as);
    }
  };

  const handlePagination = (page: number, size: number) => {
    setSkip(size * (page - 1));
    setCurrentPage(page);
    setPageSize(size);
  };

  return (
    <div className="bg-gray-50 py-6 px-4 sm:px-6 lg:px-8 min-h-[400px]">
      <RatingDetailModal ratingId={selectedRatingId} onClose={closeDetail} />
      <Spin spinning={isLoading || isRefetching} tip="Loading...">
        {allRatings.length > 0 ? (
          <>
            <div className="space-y-4">
              {allRatings.map((rating: any) => (
                <div
                  key={rating?.id}
                  id={`rating-${rating?.id}`}
                  className={rating?.id === linkedRatingId ? 'rounded-[10px] ring-2 ring-[#029385]' : ''}
                >
                  <RatingCard
                    rating={rating}
                    refetch={refetch}
                    onView={() => setSelectedRatingId(rating?.id)}
                  />
                </div>
              ))}
            </div>
            <div className="w-full flex justify-end mt-4">
              <Pagination
                current={currentPage}
                pageSize={pageSize}
                total={count}
                showSizeChanger
                showTotal={(total) => `${total} items`}
                onChange={handlePagination}
                className="!mt-2"
              />
            </div>
          </>
        ) : (
          !isLoading
          && !isRefetching && (
            <div className="flex justify-center items-center h-60">
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Feedback Found!" />
            </div>
          )
        )}
      </Spin>
    </div>
  );
}

export default StudentsFeedbackList;
