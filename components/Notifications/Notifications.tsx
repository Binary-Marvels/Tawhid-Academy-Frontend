/* eslint-disable no-nested-ternary */
import React, { useState } from 'react';
import {
 Tabs, Row, Col, Divider, Spin, Button,
} from 'antd';
import { useMutation, useQuery } from 'react-query';
import {
  CloseOutlined,
} from '@ant-design/icons';
import NotificationSlotIcon from '../Shared/NotificationsBox/NotificationSloat';
import NotificationUpdate from '../Shared/NotificationsBox/NotificationUpdate';
import { getUserMe } from '../../services/viewProfile';
import { useStore } from '../../store/store';
import { axios } from '../../utils/axios';
import NotificationSlots from './NotificationSlots';
import NotificationUpdateSlots from './NotificationUpdateSlots';

export const fetchAllNotifications = async () => {
  await axios.get('/notification/read-all-notification');
};

function Notifications({ onClose }: any) {
  const [activeTab, setActiveTab] = useState('slot');

  const refetchCount = useStore((state: any) => state.refetchCount);

  const { mutate, isLoading } = useMutation(fetchAllNotifications, {
    onSuccess: () => {
      refetchCount();
    localStorage.removeItem('fetchAllNotifications');
    },
  });

  const handleButtonClick = () => {
  localStorage.setItem('fetchAllNotifications', JSON.stringify(true));
  mutate();
  };

  const tabsItems = [
    {
      label: (
        <div className="flex flex-row gap-x-2 w-max">
          <NotificationSlotIcon
            fill={activeTab === 'slot' ? '#F1AB16' : '#6B7A99'}
          />
          <div className="pt-[3px]">Slots</div>
        </div>
      ),
      key: 'slot',
    },
    {
      label: (
        <div className="flex flex-row gap-x-2 w-max">
          <NotificationUpdate
            fill={activeTab === 'updates' ? '#F1AB16' : '#6B7A99'}
          />
          <div className="pt-[3px]">Updates</div>
        </div>
      ),
      key: 'updates',
    },
  ];

  const { data: me } = useQuery(['getMeNotification'], () => getUserMe());

  const meDataTimezone: any = me?.role === 'ADMIN'
      ? { timezone: me?.Admin?.timezone }
      : me?.role === 'AGENT'
      ? { timezone: me?.Agent?.timezone }
      : me?.role === 'SCHEDULER'
      ? { timezone: me?.Scheduler?.timezone }
      : me?.role === 'STUDENT'
      ? { timezone: me?.Student?.timezone }
      : me?.role === 'TEACHER'
      ? { timezone: me?.Teacher?.timezone }
      : me?.role === 'HR'
      ? { timezone: me?.Hr?.timezone }
      : me?.role === 'MAIN_SCHEDULER'
      ? { timezone: me?.MainScheduler?.timezone }
      : '';

  // split loggedInUserTimezone
  const loggedInUserTimezone = meDataTimezone?.timezone?.split('-')[0];

  return (
    <div className="flex flex-col items-center w-full bg-white rounded-xl text-base font-bold overflow-auto min-h-[calc(100vh-110px)] relative tabletlg:flex tabletlg:mb-[20px]">
      <div className=" w-full  minTabletlg:z-10 minTabletlg:right-[40px] minTabletlg:bg-white tabletlg:w-full">
        <Row className="flex flex-wrap items-center between w-full  max-h-11">
          <Col
            xs={16}
            sm={16}
            md={16}
            lg={16}
            xl={16}
            xxl={16}
            className="flex  justify-start pl-2  "
          >
            <Tabs
              defaultActiveKey={activeTab}
              onChange={setActiveTab}
              items={tabsItems}
              className="hide-tabs-bottom-border pr-2"
            />
          </Col>
          <Col
            xs={8}
            sm={8}
            md={8}
            lg={8}
            xl={8}
            xxl={8}
            className="text-base !text-gray-500 flex items-center justify-around pb-3 "
          >
            <Button
              type="text"
              loading={isLoading}
              onClick={handleButtonClick}
              className="px-2 text-gray-500 font-bold border-[1px] border-gray-200"
            >
              Read All
            </Button>
            <Button
              className="flex justify-center items-center hover:!bg-close_btn_color hover:!border-close_btn_color rounded-full hover:!text-[#fff] bg-transparent w-[30px] h-[30px] cursor-pointer p-0 m-0"
              onClick={onClose}
            >
              <CloseOutlined />
            </Button>
          </Col>
        </Row>
        <Divider className="border-2 border-gray-200 mb-[18px] m-0 mt-2" />
      </div>
      {/* Notificication pannel */}
      <Spin
        spinning={false}
        className="flex justify-center items-center mt-5"
      >
        <div
          className="minTabletlg:!fixed minTabletlg:!h-[calc(100vh-72px)] minTabletlg:!overflow-auto "
          style={{ width: '-webkit-fill-available' }}
        >
          {activeTab !== 'slot' ? (
            <NotificationUpdateSlots
              loggedInUserTimezone={loggedInUserTimezone}
              me={me}
            />
        ) : (
          <NotificationSlots
            loggedInUserTimezone={loggedInUserTimezone}
            me={me}
          />
        )}
        </div>
      </Spin>
    </div>
  );
}

export default Notifications;
