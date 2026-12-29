/* eslint-disable no-underscore-dangle */
import React, { useCallback, useMemo } from 'react';
import { Progress, Spin } from 'antd';
import { useStore } from '../../../store/store';

type StatItem = {
  label: string;
  value: number;
  total?: number;
};

function OnlineOfflineUserGraph() {
  const onlineSummary = useStore((state: any) => state?.onlineSummary);

  const stats = useMemo(() => {
    const entries = Object.entries(onlineSummary) as [string, any][];

    return entries
      ?.filter(([key]) => key !== 'TOTAL')
      ?.map(([user, info]) => ({
        label: user,
        value: info?.online,
        total: info?.total,
      }));
  }, [onlineSummary]);

  const renderProgressBar = useCallback((item: StatItem) => {
    const percent = item?.total && item?.total > 0 ? (item.value / item.total) * 100 : 0;

    return (
      <div key={item.label} className="online-offline-user">
        <div className="flex justify-between pb-2">
          <span className="text-[13px] leading-[100%] font-medium text-text_black_70">
            {item?.label}
          </span>
          <span className="text-[12px] leading-[100%] font-medium text-text_black_70">
            {item?.value}
            {' '}
            /
            {item?.total}
          </span>
        </div>
        <Progress
          percent={parseFloat(percent?.toFixed(2))}
          showInfo={false}
          strokeColor="#029385"
        />
      </div>
    );
  }, []);
  const isDataReady = onlineSummary
    && onlineSummary?.TOTAL
    && Number(onlineSummary?.TOTAL?.online || 0)
      + Number(onlineSummary?.TOTAL?.offline || 0)
      > 0;

  return (
    <div className="flex justify-center items-center h-[300px] w-full bg-white px-[20px] py-[27px] rounded-[21px] shadow-sm border-[1px] border-solid border-[#8E8E93]">
      {!isDataReady ? (
        <div className="flex justify-center items-center w-full h-[300px]">
          <Spin />
        </div>
      ) : (
        <div className="flex justify-center items-center h-full w-full flex-col">
          <div
            className="flex justify-between items-center w-full pb-2"
          >
            <div className="flex justify-start items-center w-full">
              <span className="text-[12px] leading-[12px] text-[#9291A5] font-normal">
                Activity
              </span>
            </div>
          </div>
          <div className="flex justify-start items-center w-full pb-2">
            <h2 className="text-[18px] leading-[22px] font-bold text-text_black_70">
              Online / Offline
            </h2>
          </div>
          <div className="h-full w-full flex flex-col gap-3">{stats?.map(renderProgressBar)}</div>
          <div className="h-full w-full pt-2 text-[13px] leading-[100%] font-medium text-text_black_70">
            <div className="flex justify-between items-center pb-2">
              <span className="flex justify-center items-center gap-2">
                <div className="rounded-full h-[10px] w-[10px] bg-[#029385]" />
                Online
              </span>
              <span>{onlineSummary?.TOTAL?.online}</span>
            </div>
            <div className="flex justify-between items-center pb-2">
              <span className="flex justify-center items-center gap-2">
                <div className="rounded-full h-[10px] w-[10px] bg-[#FF9500]" />
                Offline
              </span>
              <span>{onlineSummary?.TOTAL?.offline}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default OnlineOfflineUserGraph;
