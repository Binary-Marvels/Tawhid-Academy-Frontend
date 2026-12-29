/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable no-underscore-dangle */
import { message, Select, Spin } from 'antd';
import React, { useEffect, useMemo, useState } from 'react';
import { useQuery } from 'react-query';
import moment from 'moment-timezone';
import { getDashboardStatus } from '../../../services/dashboard';
import { STATUS_META } from '../../../utils/slotTypeColors';
import { useStore } from '../../../store/store';

export default function AllStatus({ teacherId }: { teacherId?: number | null | undefined }) {
  const selectedTimezone = useStore((store) => store?.selectedTimezone);
  const [duration, setDuration] = useState<string>('Month');
  const [startDate, setStartDate] = useState<string | undefined>(undefined);
  const [endDate, setEndDate] = useState<string | undefined>(undefined);

  const { data: statusData, isLoading } = useQuery(
    ['get-all-status', duration, teacherId, startDate, endDate],
    () => getDashboardStatus({ teacherId, startDate, endDate }),
    {
      enabled: !!teacherId || !!startDate || !!endDate,
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
    },
  );

  useEffect(() => {
    const now = moment().tz(selectedTimezone);

    if (duration === 'Day') {
      setStartDate(now?.clone().startOf('day').toISOString());
      setEndDate(now?.clone().endOf('day').toISOString());
    } else if (duration === 'Month') {
      setStartDate(now?.clone().startOf('month').startOf('day').toISOString());
      setEndDate(now?.clone().endOf('month').endOf('day').toISOString());
    }
    if (duration === 'Week') {
      setStartDate(now?.clone().subtract(1, 'week').startOf('day').toISOString());
      setEndDate(now?.clone().endOf('day').toISOString());
    }
  }, [duration, selectedTimezone]);

  const formattedStatusData = useMemo(() => {
    const raw = statusData?.allStatusCounts ?? [];

    return raw
      .map((item: any) => {
        const meta = STATUS_META[item?.status as keyof typeof STATUS_META];
        if (!meta) return null;

        return {
          ...meta,
          count: item?._count?._all,
        };
      })
      .filter(Boolean);
  }, [statusData]);

  const totalCount = useMemo(
    () => formattedStatusData?.reduce((acc: any, item: any) => acc + item?.count, 0),
    [formattedStatusData],
  );

  return (
    <div className="flex justify-center items-center h-[350px] mobile:h-[320px] w-full bg-white p-[15px] rounded-[20px] shadow-sm border-[1px] border-solid border-[#8E8E93]">
      {isLoading ? (
        <div className="flex justify-center items-center w-full max-h-[300px]">
          <Spin />
        </div>
      ) : (
        <div className="w-full h-full flex flex-col items-start">
          {/* Header */}
          <div className="w-full flex justify-between items-start">
            <div className="flex flex-col gap-3">
              <h3 className="text-[30px] leading-[30px] font-medium text-text_black_70 tablet:text-[28px] tablet:leading-[28px] mobile:text-[24px] mobile:leading-[24px]">
                {totalCount}
              </h3>
              <h5 className="text-[13px] mobile:text-[11px] leading-[100%] font-medium text-text_black_70">
                All Status in the form
              </h5>
            </div>
            {/* {!isTeacherDashboard && ( */}
            <Select
              value={duration}
              onChange={(e) => setDuration(e)}
              className="w-[130px] h-[32px] tablet:h-[29px] mobile:h-[27px] border-none !bg-[#F8F8FF] !rounded-[20px]"
              variant="borderless"
              options={[
                { value: 'Day', label: 'Daily' },
                { value: 'Week', label: 'Weekly' },
                { value: 'Month', label: 'Monthly' },
                { value: 'Year', label: 'Yearly' },
              ]}
              suffixIcon={(
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path
                    d="M3 4.5L6 7.5L9 4.5"
                    stroke="#8E8E93"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              )}
            />
            {/* )} */}
          </div>

          <div className="w-full h-[27px] mobile:h-[10px] rounded-l-[10px] rounded-r-[10px] overflow-hidden flex my-[10px] tablet:my-[12px] mobile:my-[8px]">
            {formattedStatusData?.map((item: any) => (
              <div
                key={item?.label}
                style={{
                  width: `${totalCount > 0 ? (item?.count / totalCount) * 100 : 0}%`,
                  backgroundColor: item?.color,
                }}
                className="h-full"
              />
            ))}
          </div>

          <div className="w-full">
            {formattedStatusData?.map((item: any, index: any) => (
              <div key={item?.label}>
                <div
                  className={`flex justify-between items-center py-[6px] ${
                    index !== formattedStatusData?.length - 1
                      ? ' border-[1px] border-solid border-l-0 border-t-0 border-r-0 border-b border-[#E5E5EA]'
                      : ''
                  }`}
                >
                  <div className="flex items-center gap-[10px]">
                    <span
                      className="h-[10px] w-[10px] mobile:h-[8px] mobile:w-[8px] rounded-full border-[2.5px] border-solid"
                      style={{ borderColor: item?.color }}
                    />
                    <span className="text-[13px] mobile:text-[11px] leading-[100%] font-medium text-text_black_70">
                      {item?.label}
                    </span>
                  </div>
                  <div className="flex items-center gap-7">
                    <span className="text-[14px] mobile:text-[12px] leading-[20px] mobile:leading-[18px] font-medium text-text_black_70">
                      {item?.count}
                    </span>
                    <span className="text-[12px] mobile:text-[11px] leading-[14px] mobile:leading-[13px] font-medium text-[#00000099] text-right w-[50px]">
                      {totalCount > 0
                        ? (() => {
                            const value = (item?.count / totalCount) * 100;
                            const [intPart, decPart] = value?.toFixed(2)?.split('.');
                            return `${intPart?.padStart(2, '0')}.${decPart}`;
                          })()
                        : '00.00'}
                      %
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

AllStatus.defaultProps = {
  teacherId: null,
};
