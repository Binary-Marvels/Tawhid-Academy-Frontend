/* eslint-disable react/no-array-index-key */
import React from 'react';
import { Button, Image } from 'antd';
import { getLoginUser } from '../../utils/loginUser';

const today = new Date().toISOString().split('T')[0];

const COLORS = ['#D363FF', '#506266', '#29CC39', '#CC7429', '#0755BA'];

export default function SessionDetails({ weekSchedule }: { weekSchedule: any }) {
  const { loginUserRole } = getLoginUser();
  return (
    <div className="flex flex-col gap-[9px] w-full mb-3">
      {/* Header */}
      <div
        className="flex flex-row justify-between items-center w-full px-[5px]"
        style={{ opacity: 0.8, height: '16px' }}
      >
        <span className="font-roboto font-medium text-[16px] leading-[16px] text-black">
          Session Details
        </span>
        {loginUserRole === 'STUDENT' && (
          <Button
            className="!border-none !shadow-none"
            href={`/calender?currentView=timeGridWeek&initialDate=${today}`}
          >
            View All
          </Button>
        )}
      </div>

      {/* Session cards row */}
      <div className="flex flex-row items-center gap-[10px] w-full overflow-x-auto">
        {weekSchedule
          ?.filter((item: any) => item.sessions?.length > 0)
          ?.flatMap((item: any) => item.sessions.map((session: any, i: number) => {
              const time = `${session.startTime} - ${session.endTime}`;

              // Cyclic color assignment
              const color = COLORS[i % COLORS.length];

              return (
                <div
                  key={`${item.day}-${i}`}
                  className="flex flex-row justify-center items-start gap-[10px] rounded-[10px] px-[19px] tabletlg:px-[14px] py-[14px] tabletlg:py-[10px] shrink-0 h-[61px] min-w-[196.67px] tabletlg:h-[51px] tabletlg:min-w-[170px]"
                  style={{
                    border: `1px solid ${color}`,
                    background: `${color}15`,
                  }}
                >
                  <Image
                    src="/assets/icons/calendar_red.svg"
                    preview={false}
                    alt="calendar"
                    className="shrink-0 !h-[16px] !w-[18px]"
                  />
                  <div className="flex flex-col gap-[5px]">
                    <span className="font-roboto font-normal text-[12px] leading-[12px] tabletlg:text-[10px] tabletlg:leading-[10px] text-black">
                      {item?.day}
                    </span>
                    <span className="font-roboto font-medium text-[14px] leading-[16px] tabletlg:text-[12px] tabletlg:leading-[14px]">
                      {time}
                    </span>
                  </div>
                </div>
              );
            }))}
      </div>
    </div>
  );
}
