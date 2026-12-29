import { Button, Drawer } from 'antd';
import React, { ReactNode, useEffect, useState } from 'react';
import { useQuery } from 'react-query';
import { CloseOutlined } from '@ant-design/icons';
import { useRouter } from 'next/router';
import LayoutHeader from '../LayoutHeader/LayoutHeader';
import useWindowSize from '../../../../hooks/windowDimensions';
import { getUserMe } from '../../../../services/viewProfile';
import { useStore } from '../../../../store/store';
import Notifications from '../../../Notifications/Notifications';
// import { queryClient } from '../../../../pages/_app';
import DashboardAlerts from '../../DashboardAlerts/DashboardAlerts';
import LessonLayoutSidebar from './LessonLayoutSidebar/LessonLayoutSidebar';
import useLessonStore from '../../../../store/lesson.store';

function LessonLayout({ children }: { children: ReactNode }) {
  const { width } = useWindowSize();
  const [toggle, setToggle] = useState<boolean>(false);
  const [toggleNotification, setToggleNotification] = useState<boolean>(false);

  const desktopToggle = useStore((state: any) => state.desktopToggle);
  // const setDesktopToggle = useStore((state: any) => state.setDesktopToggle);

  const router = useRouter();
  const { id } = router.query;

  // pull actions and state from Zustand
  const fetchLesson = useLessonStore((s: any) => s.fetchLesson);

  useEffect(() => {
    if (id) {
      fetchLesson(Number(id));
    }
  }, [id, fetchLesson]);

  let collapseWidth;
  if (width >= 450) {
    collapseWidth = 445;
  } else {
    collapseWidth = 330;
  }

  const onClose = () => {
    setToggle(false);
  };

  const { data } = useQuery(['getMe'], () => getUserMe());

  const toggleSidebar = () => {
    setToggle((prevState) => !prevState);
  };

  // const toggleNotifications = () => {
  //   queryClient.refetchQueries(['notifications', data?.id]);
  //   setToggleNotification((prevState) => !prevState);
  // };

  const onCloseToggleNotification = () => {
    setToggleNotification(false);
  };

  // const toggleSidebarDesktop = () => {
  //   setDesktopToggle(!desktopToggle);
  // };

  return (
    <div className="flex justify-center items-center w-full bg-[#F2F2F2]   ">
      <div className="flex flex-row h-screen w-full max-w-[97%] ">
        {width >= 992 && (
          <div
            className="overflow-auto bg-[#F2F2F2] mt-[93px] mb-4 transition-all duration-300 ease-in-out"
            style={
              desktopToggle
                ? { transition: 'width 0.4s ease', width: '100px' }
                : { transition: 'width 0.4s ease', width: '320px' }
            }
          >
            <LessonLayoutSidebar desktopToggle={desktopToggle} />
          </div>
        )}
        <div
          className={
            !desktopToggle
              ? 'flex flex-col flex-1  '
              : 'flex flex-col flex-1  backdrop:ease-in-out duration-400'
          }
          style={{
            width: !desktopToggle ? 'calc(100% - 370px)' : 'calc(100% - 100px)',
            transition: 'width 0.4s ease',
          }}
        >
          <LayoutHeader
            // userRole={data?.role}
            toggleSidebar={toggleSidebar}
            // toggleSidebarDesktop={toggleSidebarDesktop}
            // toggleNotifications={toggleNotifications}
          />
          <div className="flex-1 overflow-y-auto bg-[#F2F2F2] mt-[100px]  pl-2 pt-2 tabletlg:!mt-[88px]">
            <DashboardAlerts />
            {children}
          </div>
        </div>

        {/* This is the drawer for sidebar  */}
        <Drawer
          title={(
            <div className="text-[18px] font-bold !text-text_color">
              {data?.role === 'MAIN_SCHEDULER' ? 'MAIN SCHEDULER' : data?.role}
            </div>
          )}
          placement="left"
          onClose={onClose}
          open={toggle}
          className=" !bg-[#F2F2F2]  "
          width={collapseWidth}
          styles={{ header: { borderBottom: 'none' } }}
          closeIcon={(
            <div className="flex justify-end items-center w-full my-[5px] mr-[10px]">
              <Button className="flex justify-center items-center hover:!bg-close_btn_color hover:!border-close_btn_color rounded-full hover:!text-[#fff] bg-transparent w-[40px] h-[40px] cursor-pointer">
                <CloseOutlined />
              </Button>
            </div>
          )}
        >
          <LessonLayoutSidebar isDrawer />
        </Drawer>

        {/* This is the drawer for notification panel */}
        <Drawer
          title={false}
          placement="right"
          onClose={onCloseToggleNotification}
          open={toggleNotification}
          width={collapseWidth}
          className="notification"
          styles={{ header: { borderBottom: 'none' } }}
          closable={false}
        >
          {toggleNotification && (
            <Notifications onClose={onCloseToggleNotification} />
          )}
        </Drawer>
      </div>
    </div>
  );
}

export default React.memo(LessonLayout);
