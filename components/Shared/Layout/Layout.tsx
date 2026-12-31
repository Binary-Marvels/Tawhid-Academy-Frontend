import {
 Button, ConfigProvider, Drawer, Spin,
} from 'antd';
import React, { ReactNode, useEffect, useState } from 'react';
import { useQuery } from 'react-query';
import { CloseOutlined } from '@ant-design/icons';
import dynamic from 'next/dynamic';
import LayoutSidebar from './LayoutSidebar/LayoutSidebar';
import LayoutHeader from './LayoutHeader/LayoutHeader';
import useWindowSize from '../../../hooks/windowDimensions';
import { getUserMe } from '../../../services/viewProfile';
import { queryClient } from '../../../pages/_app';
import DashboardAlerts from '../DashboardAlerts/DashboardAlerts';
import { CustomMessagePortal } from '../CustomMessage/CustomMessage';

const Notifications = dynamic(() => import('../../Notifications/Notifications'), {
  ssr: false,
  loading: () => <Spin />,
});

function Layout({ children }: { children: ReactNode }) {
  const { width } = useWindowSize();
  const [toggle, setToggle] = useState<boolean>(false);
  const [toggleNotification, setToggleNotification] = useState<boolean>(false);
  // keep sidebar open across pages unless auto close btn is checked
  const [isSidebarOpen, setIsSidebarOpen] = useState(
    () => typeof window !== 'undefined'
      && localStorage.getItem('sidebarAutoClose') === 'false'
      && localStorage.getItem('sidebarOpen') === 'true',
  );

  useEffect(() => {
    localStorage.setItem('sidebarOpen', String(isSidebarOpen));
  }, [isSidebarOpen]);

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

  const toggleNotifications = () => {
    queryClient.refetchQueries(['notifications', data?.id]);
    setToggleNotification((prevState) => !prevState);
  };

  const onCloseToggleNotification = () => {
    setToggleNotification(false);
  };

  return (
    <div className="flex justify-center items-center w-full bg-[#F2F2F2]">
      <div className="flex flex-row h-screen w-full max-w-[100%] ">
        {width >= 992 && (
          <div className="overflow-hidden bg-[#ffffff] mt-[55px] ">
            <LayoutSidebar
              data={data}
              toggleNotifications={toggleNotifications}
              loggedInUserRole={data?.role}
              isDrawer={false}
              setIsSidebarOpen={setIsSidebarOpen}
              isSidebarOpen={isSidebarOpen}
            />
          </div>
        )}
        <div
          className={`pageContent ${'flex flex-col flex-1 '}`}
          style={{
            width: 'calc(100% - 370px)',
            transition: 'width 0.4s ease',
          }}
        >
          <LayoutHeader toggleSidebar={toggleSidebar} />
          <div className="flex-1 overflow-y-auto bg-[#F2F2F2] mt-[55px] pl-2 pt-2">
            <DashboardAlerts />
            <ConfigProvider
              theme={{
                token: {
                  colorPrimary: '#F1AB16',
                  colorLink: '#F1AB16',
                  borderRadius: 5,
                },
                components: {
                  Button: {
                    colorPrimary: '#F1AB16',
                  },
                },
              }}
            >
              {children}
            </ConfigProvider>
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
          width={collapseWidth}
          styles={{ header: { borderBottom: 'none' } }}
          closeIcon={(
            <div className="flex justify-end items-center w-full">
              <Button className="flex justify-center items-center hover:!bg-close_btn_color hover:!border-close_btn_color rounded-full hover:!text-[#fff] bg-transparent w-[40px] h-[40px] cursor-pointer">
                <CloseOutlined />
              </Button>
            </div>
          )}
        >
          <LayoutSidebar
            toggleNotifications={toggleNotifications}
            isDrawer
            data={data}
            loggedInUserRole={data?.role}
            setIsSidebarOpen={setIsSidebarOpen}
            isSidebarOpen={isSidebarOpen}
          />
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
          {toggleNotification && <Notifications onClose={onCloseToggleNotification} />}
        </Drawer>
        <CustomMessagePortal />
      </div>
    </div>
  );
}

export default React.memo(Layout);
