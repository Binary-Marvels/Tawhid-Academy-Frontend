import React, { useState } from 'react';
import ProfileHeader from '../../../components/StudentDashboard/ProfileHeader';
import SessionTab from '../../../components/StudentDashboard/SessionTab';
import StatsTab from '../../../components/StudentDashboard/StatsTab';
import Layout from '../../../components/Shared/Layout/Layout';
import ProgressTab from '../../../components/StudentDashboard/ProgressTab';

const tabItems = [
  { key: 'stats', label: 'Stats', children: <StatsTab /> },
  { key: 'session', label: 'Session', children: <SessionTab /> },
  { key: 'progress', label: 'Progress', children: <ProgressTab /> },
  {
    key: 'activities', label: 'Activities', children: <div />, disabled: true,
  },
];

export default function Page() {
  const [activeKey, setActiveKey] = useState('stats');

  return (
    <Layout>
      <div className="min-h-screen overflow-x-hidden bg-white">

        <div className="flex items-center h-[56px] px-[10px] gap-[10px]">
          <span
            className="font-roboto font-medium text-[24px] leading-[18px] whitespace-nowrap"
            style={{ color: '#2F2F2F' }}
          >
            Dashboard
          </span>
        </div>

        <div className="flex flex-col items-start w-full px-[10px] gap-[15px] bg-white">

          <div className="w-full pt-[10px]">
            <ProfileHeader />
          </div>

          <div className="flex flex-col gap-[9px] w-full mt-2">

            <div className="flex flex-row items-center gap-[45px]">
              {tabItems?.map((item) => {
                const isActive = activeKey === item?.key;
                let opacity = 0.6;
                if (item?.disabled) opacity = 0.3;
                else if (isActive) opacity = 1;
                return (
                  <button
                    key={item?.key}
                    type="button"
                    onClick={() => { if (!item?.disabled) setActiveKey(item?.key); }}
                    className="font-roboto font-semibold text-[16px] leading-[18px] bg-transparent border-none p-0"
                    style={{
                      color: '#000000',
                      opacity,
                      cursor: item?.disabled ? 'not-allowed' : 'pointer',
                      textDecoration: isActive && !item?.disabled ? 'underline' : 'none',
                    }}
                  >
                    {item?.label}
                  </button>
                );
              })}
            </div>
            <div
              className="w-full"
              style={{ borderTop: '1px solid #959595', opacity: 0.3 }}
            />
          </div>
          <div className="w-full">
            {tabItems?.find((item) => item?.key === activeKey)?.children}
          </div>
        </div>
      </div>
    </Layout>
  );
}
