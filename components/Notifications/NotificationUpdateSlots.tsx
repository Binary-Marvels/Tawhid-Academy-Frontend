import React from 'react';
import {
 Button, Empty, message, Spin,
} from 'antd';
import { useInfiniteQuery } from 'react-query';
import { DownOutlined, LoadingOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import { queryClient } from '../../pages/_app';
import { getNotificationsUpdates } from '../../services/notifications';
import NotificationBox from '../Shared/NotificationsBox/NotificationBox';
import useIntersectionObserver from '../../hooks/useIntersectionObserver';
import getTimezoneAbbreviation from '../../utils/shortTimezone';

function NotificationUpdateSlots({
  me,
  loggedInUserTimezone,
}: {
  me: any;
  loggedInUserTimezone: any;
}) {
  const {
 data, isLoading, fetchNextPage, hasNextPage, isFetchingNextPage,
} = useInfiniteQuery(
      ['updatedNotifications', me?.id],
      ({ pageParam = 0 }) => getNotificationsUpdates({
          skip: pageParam,
          take: 10,
        }),
      {
        onSuccess: () => {
          if (me?.id) {
            queryClient.refetchQueries(['getUnseenNotificationscount', me?.id]);
          }
        },
        onError: (err: any) => {
          message.error({
            content: err?.response?.data?.message,
            style: {
              width: 600,
              margin: 'auto',
              textAlign: 'center',
              marginTop: '55px',
            },
          });
        },
        getNextPageParam: (lastPage) => lastPage.nextFrom,
        keepPreviousData: true,
        refetchOnWindowFocus: false,
        refetchOnReconnect: false,
      },
    );

  const loadMoreButtonRef = React.useRef() as any;

  useIntersectionObserver({
    target: loadMoreButtonRef,
    onIntersect: fetchNextPage,
    enabled: !!hasNextPage,
  });

  // converting subArrays into array for mapping
  const flattedData: any = data?.pages
    ?.map((val: any) => val?.notifications)
    .flat();

  // abbreviationTimezone for loggedIn users
  const abbreviationTimezone = getTimezoneAbbreviation(loggedInUserTimezone);

  return (
    <div>
      <Spin
        spinning={isLoading}
        className="flex justify-center items-center w-full h-full "
      >
        {flattedData?.length > 0 ? (
          flattedData?.map((item: any, index: any) => {
            const slotWith = item?.Users?.filter(
              (user: any) => user.id !== me?.id,
            );

            return (
              <div
                key={item?.id}
                className="flex justify-normal items-center !z-40"
              >
                <NotificationBox
                  data={item}
                  users={slotWith}
                  time={
                    item?.Slot?.addTimeStart
                    && item?.Slot?.addTimeEnd
                    && `${abbreviationTimezone} ${dayjs(item?.Slot?.addTimeStart)
                      ?.tz(loggedInUserTimezone)
                      ?.format('hh:mm A')} - ${dayjs(item?.Slot?.addTimeEnd)
                      ?.tz(loggedInUserTimezone)
                      ?.format('hh:mm A')}`
                  }
                  loggedInUserTimezone={loggedInUserTimezone}
                  isLastItem={index === flattedData.length - 1}
                />
              </div>
            );
          })
        ) : (
          <div className="!min-h-[calc(100vh-200px)] flex justify-center items-center">
            <Empty description="No Notification" />
          </div>
        )}
      </Spin>
      {/* Load More Button For Pagination */}
      <div className="flex justify-center items-center w-full">
        {hasNextPage && (
          <Button
            ref={loadMoreButtonRef}
            disabled={isFetchingNextPage}
            className="my-5 font-[700] text-[15px] flex justify-center items-center !text-white rounded-[21px] !bg-primary_color hover:!bg-primary_color border-primary_color hover:!border-primary_color "
          >
            {isFetchingNextPage ? (
              <span className="font-medium">
                Load more
                <LoadingOutlined rev={undefined} className="ml-2" />
              </span>
            ) : (
              <span className="font-medium">
                Load more
                <DownOutlined rev={undefined} className="ml-2" />
              </span>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}

export default NotificationUpdateSlots;
