/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { Badge, Image } from 'antd';
import React, { useEffect } from 'react';
import { useQuery } from 'react-query';
import io from 'socket.io-client';
import { getUserMe } from '../../../../services/viewProfile';
import { getUnseenNotificationscount } from '../../../../services/notifications';
import { useStore } from '../../../../store/store';
import { baseurl } from '../../../../utils/axios';

function NotificationCounter({
  toggleNotifications,
  isMobile = true,
}: {
  toggleNotifications: any;
  isMobile: boolean;
}) {
  const { data: getMe } = useQuery(['getMe'], () => getUserMe());

  const { data: notificationCount, refetch } = useQuery(
    ['getUnseenNotificationscount', getMe?.id],
    () => getUnseenNotificationscount(),
    {
      onSuccess: (res: any) => {
        if (res?.count === 0) {
          localStorage.removeItem('fetchAllNotifications');
        }
      },
      enabled: !!getMe?.id,
    },
  );
  const setRefetchCount = useStore((state: any) => state.setRefetchCount);
  setRefetchCount(refetch);

  // eslint-disable-next-line consistent-return
  useEffect(() => {
    if (getMe?.id) {
      const socket = io(
        `${baseurl()}/notifications`,
        {
          transports: ['websocket'],
          reconnection: true,
          reconnectionDelay: 1000,
          reconnectionDelayMax: 5000,
          reconnectionAttempts: 99999,
          autoConnect: true,
        },
      );

      socket.on('connect', () => {
        socket.emit('subscribeToNotifications', getMe?.id);
      });

      socket.on(`notifications-${getMe?.id}`, () => {
        refetch();

        const notificationSound = new Audio('/assets/sounds/notification.mp3');
        notificationSound.volume = 0.4;

        notificationSound
          .play()
          // eslint-disable-next-line no-console
          .catch((error) => console.log('Error playing the sound:', error));
      });
      return () => {
        socket?.disconnect();
        socket?.off('connect');
        socket?.off('disconnect');
        socket?.off('subscribeToNotifications');
      };
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getMe?.id]);

  const notifications = localStorage.getItem('fetchAllNotifications');
  return (
    <div>
      {isMobile ? (
        <div
          className=" flex justify-center items-center relative w-full h-[50px]"
          onClick={toggleNotifications}
        >
          <div className="flex justify-center items-center absolute -top-2 right-2 z-30">
            {(!notifications || notificationCount?.count > 0) && (
              <Badge
                count={notificationCount?.count}
                offset={[-8, 10]}
                size="default"
              />
            )}
          </div>
          <div className="w-full rounded-[10px] hover:!bg-primary_color_lite cursor-pointer bg-white !text-text_color hover:!text-text_color sidebar_btn !h-[50px]">
            <div className="flex justify-center w-full h-full items-center ">
              <Image
                src="/assets/icons/bell_icon.svg"
                alt="notification"
                preview={false}
                height={30}
                width={30}
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="px-4">
          <div className="w-full h-[50px] px-3 flex items-center !my-2 rounded-[10px] hover:!bg-primary_color_lite cursor-pointer bg-white !text-text_color hover:!text-text_color sidebar_btn">
            <div
              className=" flex justify-start items-center relative w-full h-[50px]"
              onClick={toggleNotifications}
            >
              <div className="flex justify-start items-center gap-x-3">
                <div>
                  <Image
                    src="/assets/icons/bell_icon.svg"
                    alt="notification"
                    preview={false}
                    height={30}
                    width={30}
                  />
                </div>
                <span className="w-full h-full text-[14px] font-medium text-[#5C5E64] leading-5">
                  Notification
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default NotificationCounter;
