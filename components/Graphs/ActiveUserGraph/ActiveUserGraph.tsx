/* eslint-disable max-len */
import React, { useCallback } from 'react';
import { message, Progress, Spin } from 'antd';
import { useQuery } from 'react-query';
import { activeUsers } from '../../../services/graph';

type StatItem = {
  label: string;
  value: number;
  total?: number;
};

function ActiveUserGraph() {
  const { data, isLoading } = useQuery(
    ['dashboard-active-users'],
    () => activeUsers({ isDashboard: true }),
    {
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
    },
  );

  const totalStudents = (data?.counts?.students ?? 0) + (data?.inActiveUsersCounts?.students ?? 0);
  const totalTeachers = (data?.counts?.teachers ?? 0) + (data?.inActiveUsersCounts?.teachers ?? 0);
  const totalOtherUsers = (data?.counts?.otherusers ?? 0)
    + (data?.inActiveUsersCounts?.otherusers ?? 0);

  const stats = [
    {
      label: 'Student',
      value: data?.counts?.students,
      total: totalStudents,
    },
    {
      label: 'Teacher',
      value: data?.counts?.teachers,
      total: totalTeachers,
    },
    {
      label: 'Other Users',
      value: data?.counts?.otherusers,
      total: totalOtherUsers,
    },
  ];

  const renderProgressBar = useCallback((item: StatItem) => {
    const percent = item?.total && item?.total > 0 ? (item.value / item.total) * 100 : 0;

    return (
      <div key={item.label} className="active-inactive-user">
        <div className="flex justify-between pb-1">
          <span className="text-[13px] leading-[100%] font-medium text-text_black_70 tablet:text-[11px]">
            {item?.label}
          </span>
          <span className="text-[14px] leading-[100%] text-text_black_70 tablet:text-[12px]">
            <span className="font-bold">{item?.value}</span>
            {' '}
            /
            {' '}
            <span className="font-medium">{item?.total}</span>
          </span>
        </div>
        <Progress
          percent={parseFloat(percent.toFixed(2))}
          showInfo={false}
          strokeColor="#067460"
        />
      </div>
    );
  }, []);

  return (
    <div className="flex justify-center items-center h-[300px] tabletlg:h-[270px] mobile:h-[260px] w-full bg-white p-[20px] rounded-[21px] shadow-sm border-[1px] border-solid border-[#8E8E93]">
      <div className="flex justify-center items-center h-full w-full flex-col">
        <div className="flex justify-between items-center w-full pb-3">
          <div className="flex justify-start items-center w-full">
            <span className="text-[12px] leading-[12px] text-[#9291A5] font-normal tablet:text-[11px]">
              Activity
            </span>
          </div>
        </div>
        <div className="flex justify-between items-center w-full pb-5">
          <div>
            <h2 className="text-[18px] leading-[22px] font-bold text-text_black_70 tablet:text-[16px] tablet:leading-[20px] mobile:text-[14px] mobile:leading-[18px]">
              Active / Inactive
            </h2>
          </div>
          <div className="flex flex-row gap-4 justify-center items-center h-full pt-2 text-[13px] leading-[100%] font-medium text-text_black_70 mobile:text-[11px]">
            <div className="flex justify-between items-center pb-2">
              <span className="flex justify-center items-center gap-2">
                <div className="rounded-full h-[10px] w-[10px] mobile:h-[8px] mobile:w-[8px] bg-[#067460]" />
                Active Status
              </span>
            </div>
            <div className="flex justify-between items-center pb-2">
              <span className="flex justify-center items-center gap-2">
                <div className="rounded-full h-[10px] w-[10px] mobile:h-[8px] mobile:w-[8px] bg-[#FFCC00]" />
                Inactive Status
              </span>
            </div>
          </div>
        </div>
        {isLoading ? (
          <div className="h-full w-full flex flex-col gap-4">
            <Spin />
          </div>
        ) : (
          <div className="h-full w-full flex flex-col gap-4">
            {stats?.map(renderProgressBar)}
          </div>
        )}
      </div>
    </div>
  );
}

export default ActiveUserGraph;
