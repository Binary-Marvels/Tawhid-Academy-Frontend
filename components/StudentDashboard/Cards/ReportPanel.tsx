/* eslint-disable react/require-default-props */
import React from 'react';
import {
  Empty, Image, Progress,
} from 'antd';
import {
  BarChartOutlined, CheckOutlined, StarFilled,
} from '@ant-design/icons';

function CompletedCheckIcon({ size }: { size: number }) {
  return (
    <div
      className="flex items-center justify-center shrink-0"
      style={{
        width: size, height: size, borderRadius: '50%', background: '#029385',
      }}
    >
      <CheckOutlined style={{ fontSize: Math.round(size / 2), color: '#FFFFFF' }} />
    </div>
  );
}

export interface ReportRecentItem {
  id: number;
  title: string;
  imageSrc: string;
  date: string;
}

export interface ReportPanelProps {
  itemLabel: string;
  recentHeading: string;
  emptyRecentText: string;
  overallPercent: number;
  completedCount: number;
  totalCount: number;
  inProgressCount: number;
  pointsEarned: number;
  lastCompleted?: { title: string; date: string };
  recentlyCompleted: ReportRecentItem[];
}

function getCompletionMessage(overallPercent: number) {
  if (overallPercent >= 80) return 'Excellent! Keep it up!';
  if (overallPercent >= 50) return 'Great Job! Keep it up!';
  if (overallPercent >= 20) return 'Keep Going!';
  return "Let's get started!";
}

function StatRow({
  color, label, value, checked,
}: { color: string; label: string; value: number; checked?: boolean }) {
  return (
    <div className="w-full flex items-center justify-between gap-2">
      <div className="flex items-center gap-[8px]">
        <span className="w-[18px] h-[18px] flex items-center justify-center shrink-0">
          {checked ? (
            <CompletedCheckIcon size={18} />
          ) : (
            <span
              className="w-[13px] h-[13px] rounded-full"
              style={{ border: `1.5px solid ${color}`, background: 'transparent' }}
            />
          )}
        </span>
        <span className="text-[14px] leading-[18px] text-black">{label}</span>
      </div>
      <span className="font-bold text-[14px] leading-[16px]" style={{ color }}>{value}</span>
    </div>
  );
}

function ReportPanel({
  itemLabel,
  recentHeading,
  emptyRecentText,
  overallPercent,
  completedCount,
  totalCount,
  inProgressCount,
  pointsEarned,
  lastCompleted,
  recentlyCompleted,
}: ReportPanelProps) {
  return (
    <div
      className="w-full h-fit flex flex-col gap-[20px] bg-white rounded-[10px] p-4 tabletminSm:p-5"
      style={{ border: '1px solid rgba(142, 142, 147, 0.2)' }}
    >
      <div className="w-full flex items-center gap-2 flex-nowrap">
        <BarChartOutlined style={{ color: '#029385', fontSize: 20 }} />
        <span
          className="font-bold text-[18px] leading-[16px] text-black whitespace-nowrap"
          style={{ fontFamily: 'Roboto, sans-serif' }}
        >
          Report
        </span>
      </div>

      <div className="w-full flex items-center gap-4 flex-wrap">
        <div className="relative shrink-0" style={{ width: 90, height: 90 }}>
          <Progress
            type="circle"
            size={90}
            strokeWidth={9}
            showInfo={false}
            trailColor="rgba(2, 147, 133, 0.1)"
            strokeColor="#F79029"
            percent={totalCount ? ((completedCount + inProgressCount) / totalCount) * 100 : 0}
            success={{
              percent: totalCount ? (completedCount / totalCount) * 100 : 0,
              strokeColor: '#029385',
            }}
          />
          <div className="absolute inset-0 flex items-center justify-center">
            <span style={{ color: '#029385', fontWeight: 700, fontSize: 20 }}>
              {overallPercent}
              %
            </span>
          </div>
        </div>
        <div className="flex-1 min-w-[180px] flex flex-col gap-[10px]">
          <h3 className="m-0 font-bold text-[18px] leading-[16px] text-black">Overall Completion</h3>
          <p className="m-0 text-[15px] leading-[16px] text-black">
            {completedCount}
            {' of '}
            {totalCount}
            {' '}
            {itemLabel}
            {' Completed'}
          </p>
          <p className="m-0 font-bold text-[16px] leading-[16px]" style={{ color: '#029385' }}>
            {getCompletionMessage(overallPercent)}
          </p>
        </div>
      </div>

      <div
        className="w-full flex flex-col gap-[15px] rounded-[10px] p-[13px]"
        style={{ border: '1px solid rgba(142, 142, 147, 0.2)' }}
      >
        <StatRow color="#029385" label="Completed" value={completedCount} checked />
        <StatRow color="#F79029" label="In Progress" value={inProgressCount} />

        <div className="w-full flex items-center justify-between gap-2">
          <div className="flex items-center gap-[8px]">
            <span className="w-[18px] h-[18px] flex items-center justify-center shrink-0">
              <StarFilled style={{ color: '#FBB540', fontSize: 14 }} />
            </span>
            <span className="text-[14px] leading-[18px] text-black">Points Earned</span>
          </div>
          <span className="font-bold text-[14px] leading-[16px] text-black">{pointsEarned}</span>
        </div>

        {lastCompleted && (
          <div className="w-full flex items-start justify-between gap-2">
            <div className="flex items-center gap-[8px] shrink-0">
              <span className="w-[18px] h-[18px] flex items-center justify-center shrink-0">
                <Image
                  src="/assets/icons/calndr.svg"
                  alt="last completed"
                  width={12}
                  height={13}
                  preview={false}
                  style={{ display: 'block' }}
                />
              </span>
              <span className="text-[14px] leading-[18px] text-black whitespace-nowrap">Last Completed</span>
            </div>
            <div className="flex flex-col items-end gap-[2px] min-w-0 max-w-[65%]">
              <span className="block w-full max-w-full truncate text-right font-bold text-[14px] leading-[16px] text-black">
                {lastCompleted.title}
              </span>
              <span className="text-[12px] leading-[16px] text-black whitespace-nowrap">
                {lastCompleted.date}
              </span>
            </div>
          </div>
        )}
      </div>

      <div
        className="w-full flex flex-col gap-[15px] rounded-[10px] p-[13px]"
        style={{ border: '1px solid rgba(142, 142, 147, 0.2)' }}
      >
        <h3 className="m-0 font-bold text-[18px] leading-[22px] text-black">{recentHeading}</h3>

        {recentlyCompleted.length === 0 && (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={emptyRecentText} />
        )}

        {recentlyCompleted.length > 0 && (
          <div className="flex flex-col gap-4">
            {recentlyCompleted?.map((row) => (
              <div key={row.id} className="w-full flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 min-w-0">
                  <Image
                    src={row?.imageSrc}
                    alt={row?.title}
                    preview={false}
                    className="!h-[38px] !w-[38px] !aspect-square !object-cover !rounded-[3px] !border !border-[rgba(142,142,147,0.2)]"
                  />
                  <div className="flex flex-col min-w-0 gap-[2px]">
                    <span
                      className="block w-full max-w-full truncate font-semibold text-[14px] leading-[16px] text-black"
                      style={{ fontFamily: 'Poppins, sans-serif' }}
                    >
                      {row?.title}
                    </span>
                    <span className="text-[12px] leading-[16px] text-black whitespace-nowrap">{row?.date}</span>
                  </div>
                </div>
                <CompletedCheckIcon size={20} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default ReportPanel;
