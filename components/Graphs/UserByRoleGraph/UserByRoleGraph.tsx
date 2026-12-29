/* eslint-disable no-underscore-dangle */
import React, { useCallback, useMemo } from 'react';
import { useQuery } from 'react-query';
import { Progress, Spin } from 'antd';
import { getuserByRole } from '../../../services/graphs';

type StatItem = {
  label: string;
  value: number;
  total?: number;
  color: string;
};

const roleColorMap: Record<string, string> = {
  'MAIN SCHEDULER': '#FF9500',
  TEACHER: '#FFCC00',
  STUDENT: '#FF6633',
  SCHEDULER: '#00C7BE',
  ADMIN: '#029385',
};

function UserByRoleGraph() {
  const { data, isLoading } = useQuery(['get-users'], () => getuserByRole(), {
    select: (res: any) => {
      const order = [
        'ADMIN',
        'STUDENT',
        'TEACHER',
        'MAIN_SCHEDULER',
        'SCHEDULER',
      ];

      // Step 1: Filter unwanted roles
      const filtered = res?.filter(
        (item: any) => item?.role !== 'HR' && item?.role !== 'AGENT',
      );

      // Step 2: Create a map of existing roles
      const roleMap = new Map(
        filtered?.map((item: any) => [item?.role, item?._count]),
      );

      // Step 3: Build the final array based on the order
      return order.map((role) => ({
        label: role.replaceAll('_', ' '),
        value: roleMap.get(role) ?? 0,
      }));
    },
  });

  const stats = useMemo(() => {
    if (!data) return [];

    const max = Math.max(...data.map((d: any) => d?.value)) || 1;

    return data?.map((item: any) => ({
      label: item?.label,
      value: item?.value,
      total: max,
      color: roleColorMap[item?.label] || '#999',
    }));
  }, [data]);

  const renderProgressBar = useCallback((item: StatItem) => {
    const percent = (item.value / (item.total || 1)) * 100;

    return (
      <div key={item?.label} className="user-by-role">
        <div className="flex justify-between">
          <span className="text-[13px] font-medium leading-[100%] text-text_black_70 tablet:text-[12px] mobile:text-[11px]">
            {item?.label}
          </span>
          <span className="text-[12px] font-bold leading-[14px] text-primary_color tablet:text-[11px]">
            {item.value}
          </span>
        </div>
        <Progress
          percent={parseFloat(percent?.toFixed(2))}
          showInfo={false}
          strokeColor={item.color}
        />
      </div>
    );
  }, []);

  return (
    <div className="flex justify-center items-center h-[300px] tablet:h-[295px] mobile:h-[285px] w-full bg-white p-[20px] pb-[15px] rounded-[21px] shadow-sm border-[1px] border-solid border-[#8E8E93]">
      {isLoading ? (
        <div className="flex justify-center items-center w-full h-[300px]">
          <Spin />
        </div>
      ) : (
        <div className="flex justify-center items-center h-full w-full flex-col">
          <div className="flex justify-start items-center w-full pb-[6px]">
            <h2 className="text-[12px] font-normal text-[#9291A5] leading-[12px] tablet:text-[11px]">
              Activity
            </h2>
          </div>
          <div className="flex justify-start items-center w-full pb-[11px]">
            <h2 className="text-[18px] leading-[22px] font-bold text-text_black_70 tablet:text-[16px] mobile:text-[14px]">
              User by Roles
            </h2>
          </div>
          <div className="h-[300px] flex flex-col gap-[8px] tablet:gap-[6px] mobile:gap-[4px] w-full overflow-hidden overflow-y-auto">
            {stats?.map(renderProgressBar)}
          </div>
        </div>
      )}
    </div>
  );
}

export default UserByRoleGraph;
