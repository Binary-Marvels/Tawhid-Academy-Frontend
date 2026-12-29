/* eslint-disable react/no-danger */
/* eslint-disable @next/next/no-img-element */
/* eslint-disable react/require-default-props */
import React, { useMemo, useState } from 'react';
import {
 Button, Empty, message as antdMessage, Spin,
} from 'antd';
import { SyncOutlined, CheckCircleFilled } from '@ant-design/icons';
import {
 useInfiniteQuery, useMutation, useQuery,
} from 'react-query';
import {
  completeActivity,
  getActivities,
  getActivitiesByLesson,
  retakeActivity,
  startActivity,
} from '../../../services/activity';
import { customMessage as message } from '../../Shared/CustomMessage/CustomMessage';

interface ActivityTabViewProps {
  lessonId?: any;
  studentId?: any;
  lessonAttemptId?: any;
  // demo sessions: shown without Start / Complete / Retake (a demo has no lesson
  // attempt, which the backend needs to record them)
  viewOnly?: boolean;
  // demo sessions: the demo course, whose own linked activities are shown
  demoCourseId?: number;
}

const DEMO_ACTIVITIES_PAGE_SIZE = 10;

// Helper: pull the latest attempt (if any) off an activity page item
function getLatestAttempt(pageItem: any) {
  const attempts = pageItem?.Activity?.ActivityAttempts;
  if (!attempts || attempts.length === 0) return null;
  return attempts[attempts.length - 1];
}

function ActivityTabView({
  lessonId, studentId, lessonAttemptId, viewOnly = false, demoCourseId,
}: ActivityTabViewProps) {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [showFullDescription, setShowFullDescription] = useState<boolean>(false);

  const { data: lessonData, isLoading: lessonLoading, refetch } = useQuery(
    ['session-activities', lessonId, studentId],
    () => getActivitiesByLesson({ lessonId, studentId }),
    { refetchOnWindowFocus: false, enabled: !viewOnly && !!lessonId },
  );

  const {
    data: demoData,
    isLoading: demoLoading,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useInfiniteQuery(
    ['demo-activities', demoCourseId],
    ({ pageParam = 0 }) => getActivities({
      demoCourseId,
      skip: pageParam,
      take: DEMO_ACTIVITIES_PAGE_SIZE,
      // not only the lessons this teacher has taught
      all: true,
    }),
    {
      refetchOnWindowFocus: false,
      enabled: viewOnly && !!demoCourseId,
      getNextPageParam: (lastPage) => lastPage?.nextFrom || undefined,
    },
  );

  const isLoading = viewOnly ? demoLoading : lessonLoading;

  const { mutate: startMutate, isLoading: startIsLoading } = useMutation(startActivity, {
    onSuccess: () => {
      refetch();
      antdMessage.success('Activity Started');
    },
    onError: (err: { response: { data: { message: string } } }) => {
      message.error(err?.response?.data?.message || 'Failed to Start Activity');
    },
  });

  const { mutate: completeMutate, isLoading: completeIsLoading } = useMutation(completeActivity, {
    onSuccess: () => {
      refetch();
      antdMessage.success('Activity Completed successfully');
    },
    onError: (err: { response: { data: { message: string } } }) => {
      message.error(err?.response?.data?.message || 'Failed to Complete activity');
    },
  });

  const { mutate: retakeMutate, isLoading: retakeIsLoading } = useMutation(retakeActivity, {
    onSuccess: () => {
      refetch();
      antdMessage.success('Activity Retake successfully');
    },
    onError: (err: { response: { data: { message: string } } }) => {
      message.error(err?.response?.data?.message || 'Failed to Retake activity');
    },
  });

  const activities = useMemo(() => {
    const items: any[] = viewOnly
      // same shape as the by-lesson list: { id, Activity }
      ? (demoData?.pages ?? []).flatMap((page) => page?.activities ?? [])
        .map((activity) => ({ id: activity.id, Activity: activity }))
      : lessonData?.activities ?? [];

    // De-dupe by page id (each entry is already a unique lesson-page/activity pairing)
    const map = new Map();
    items.forEach((item: any) => {
      const pageId = item?.id;
      if (!pageId) return;
      map.set(pageId, item);
    });

    return Array.from(map.values());
  }, [viewOnly, demoData, lessonData]);

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center py-[40px]">
        <Spin />
      </div>
    );
  }

  if (!activities?.length) {
    return (
      <div className="h-full flex items-center justify-center">
        <Empty description="No Activities Found" />
      </div>
    );
  }

  const currentActivity = activities[currentIndex];

  if (!currentActivity) {
    return (
      <div className="h-full flex items-center justify-center">
        <Empty description="No Activities Found" />
      </div>
    );
  }

  const currentAttempt = getLatestAttempt(currentActivity);
  const currentStatus = currentAttempt?.status; // undefined | 'ASSIGNED' | 'COMPLETED'

  let iframeHtml = '';
  if (currentActivity?.Activity?.embeddedIframeHtml) {
    iframeHtml = currentActivity?.Activity?.embeddedIframeHtml
      ?.replace(/width="[^"]*"/, 'width="100%"')
      ?.replace('max-width:100%', 'width:100%;max-width:100%');
  }

  return (
    <div className="w-full h-full overflow-y-auto px-1 py-3 flex flex-col gap-[14px]">
      {/* ── Thumbnail strip ── */}
      <div className="w-full overflow-x-auto" style={{ scrollbarWidth: 'none' }}>
        <div className="flex gap-[10px] pb-1" style={{ width: 'max-content' }}>
          {activities.map((activity: any, index: number) => {
            const isSelected = index === currentIndex;
            const attempt = getLatestAttempt(activity);
            const isCompleted = attempt?.status === 'COMPLETED';
            const imgSrc = `${process.env.NEXT_PUBLIC_BACKEND_URL}/${activity?.Activity?.Image?.url}`;

            return (
              <button
                key={activity?.id ?? index}
                type="button"
                onClick={() => {
                  setCurrentIndex(index);
                  setShowFullDescription(false);
                }}
                style={{
                  width: '188px',
                  flexShrink: 0,
                  padding: 0,
                  background: 'none',
                  border: `2.5px solid ${isSelected ? '#029385' : 'transparent'}`,
                  borderRadius: '8px',
                  cursor: 'pointer',
                  position: 'relative',
                  outline: 'none',
                  transition: 'border-color 0.2s',
                }}
              >
                {/* Thumbnail image */}
                <div
                  style={{
                    width: '100%',
                    height: '80px',
                    borderRadius: '6px',
                    overflow: 'hidden',
                  }}
                >
                  <img
                    src={imgSrc}
                    alt={activity?.Activity?.title}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block',
                    }}
                  />
                </div>

                {/* Completed badge */}
                {isCompleted && (
                  <CheckCircleFilled
                    style={{
                      position: 'absolute',
                      top: '4px',
                      right: '4px',
                      color: '#029385',
                      fontSize: '14px',
                      background: '#fff',
                      borderRadius: '50%',
                    }}
                  />
                )}
              </button>
            );
          })}
          {viewOnly && hasNextPage && (
            <Button
              type="link"
              className="!h-[85px] shrink-0"
              loading={isFetchingNextPage}
              onClick={() => fetchNextPage()}
            >
              {isFetchingNextPage ? 'Loading...' : 'Load More'}
            </Button>
          )}
        </div>
      </div>

      {/* ── Activity detail ── */}
      {currentActivity?.Activity && (
        <>
          <h2
            className="tablet:block hidden mb-0 font-semibold text-[22px] leading-[32px] text-black"
            style={{ fontFamily: 'Montserrat, sans-serif' }}
          >
            {currentActivity?.Activity?.title}
          </h2>
          <div className="activity-content w-full overflow-hidden">
            <div>
              <h2
                className="tablet:hidden block mb-4 font-semibold text-[22px] leading-[24px] text-black"
                style={{ fontFamily: 'Montserrat, sans-serif' }}
              >
                {currentActivity?.Activity?.title}
              </h2>
              <p
                className="m-0 font-normal leading-[26px] text-[15px] text-[#625B71]"
                style={
                  !showFullDescription
                    ? {
                        display: '-webkit-box',
                        WebkitLineClamp: 4,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                      }
                    : {}
                }
              >
                {currentActivity?.Activity?.description}
              </p>
              {currentActivity?.Activity?.description && (
                <button
                  type="button"
                  onClick={() => setShowFullDescription(!showFullDescription)}
                  className="mt-2 text-primary_color font-medium bg-transparent border-none cursor-pointer p-0"
                >
                  {showFullDescription ? 'Read Less' : 'Read More'}
                </button>
              )}
            </div>
          </div>

          {/* iframe embed */}
          {iframeHtml && (
            <div
              className="w-full rounded-[8px] overflow-hidden"
              style={{ minHeight: '400px' }}
              dangerouslySetInnerHTML={{ __html: iframeHtml }}
            />
          )}

          {/* Action buttons (none in a demo: nothing is recorded there) */}
          {!viewOnly && (
          <div className="flex items-center justify-end gap-[10px] flex-wrap">
            {/* No attempts yet → Start */}
            {!currentAttempt && (
              <Button
                style={{
                  background: '#029385',
                  border: 'none',
                  width: '124px',
                  height: '40px',
                  borderRadius: '4.5px',
                  fontFamily: 'Roboto',
                  fontWeight: 500,
                  fontSize: '20px',
                  color: '#FFFFFF',
                }}
                loading={startIsLoading}
                onClick={() => startMutate({ id: currentActivity?.Activity?.id, lessonAttemptId })}
              >
                Start
              </Button>
            )}

            {/* Has attempt, status ASSIGNED → Complete */}
            {currentStatus === 'ASSIGNED' && (
              <Button
                style={{
                  background: '#029385',
                  border: 'none',
                  width: '124px',
                  height: '40px',
                  borderRadius: '4.5px',
                  fontFamily: 'Roboto',
                  fontWeight: 500,
                  fontSize: '20px',
                  color: '#FFFFFF',
                }}
                loading={completeIsLoading}
                onClick={() => completeMutate(currentAttempt?.id)}
              >
                Complete
              </Button>
            )}

            {/* Has attempt, status COMPLETED → Retake */}
            {currentStatus === 'COMPLETED' && (
              <Button
                icon={<SyncOutlined />}
                style={{
                  background: '#F04438',
                  border: 'none',
                  width: '124px',
                  height: '40px',
                  borderRadius: '4.5px',
                  fontFamily: 'Roboto',
                  fontWeight: 500,
                  fontSize: '20px',
                  color: '#FFFFFF',
                }}
                loading={retakeIsLoading}
                onClick={() => retakeMutate(currentAttempt?.id)}
              >
                Retake
              </Button>
            )}
          </div>
          )}
        </>
      )}
    </div>
  );
}

export default ActivityTabView;
