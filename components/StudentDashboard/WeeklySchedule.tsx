/* eslint-disable react/no-array-index-key */
import React from 'react';
import { Empty } from 'antd';

interface WeeklyScheduleProps {
  weekSchedule?: { day: string; sessions: { startTime: string; endTime: string }[] }[];
  loading?: boolean;
}

function WeeklySchedule({ weekSchedule, loading }: WeeklyScheduleProps) {
  const rows = (weekSchedule ?? []).flatMap((entry) => (entry.sessions ?? []).map((session) => ({
      day: entry.day?.slice(0, 3),
      start: session.startTime,
      end: session.endTime,
    })));

  return (
    <div className="flex flex-col gap-[15px] w-full bg-white rounded-[10px] p-[15px]" style={{ border: '1px solid #8E8E9333' }}>
      <span className="font-roboto font-medium text-[16px] leading-[16px] text-black">Weekly Schedule</span>

      <div className="flex flex-col gap-[8px] w-full">
        {!loading && rows.length === 0 && (
          <Empty description="No sessions scheduled this week" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        )}

        {rows.map((item, index) => (
          <div
            key={`${item.day}-${item.start}-${index}`}
            className="flex items-stretch w-full rounded-[9px] overflow-hidden"
            style={{ border: '1px solid #8E8E9333' }}
          >
            <div
              className="flex items-center justify-center w-[80px] px-[10px] py-[12px] shrink-0"
              style={{ borderRight: '1px solid #8E8E9333' }}
            >
              <span className="font-roboto font-semibold text-[14px] leading-[14px] text-black opacity-90 whitespace-nowrap">
                {item.day}
              </span>
            </div>
            <div className="flex flex-1 items-center justify-between gap-[10px] px-[10px] py-[12px] min-w-0">
              <span className="font-roboto font-normal text-[14px] leading-[14px] text-black whitespace-nowrap">
                {item.start}
              </span>
              <div className="flex-1 max-w-[48px] h-[2px] bg-black rounded-[10px] shrink-0" />
              <span className="font-roboto font-normal text-[14px] leading-[14px] text-black whitespace-nowrap">
                {item.end}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

WeeklySchedule.defaultProps = { weekSchedule: [], loading: false };

export default WeeklySchedule;
