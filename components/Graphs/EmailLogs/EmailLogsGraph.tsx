/* eslint-disable no-underscore-dangle */
/* eslint-disable react-hooks/exhaustive-deps */
import dynamic from 'next/dynamic';

import React, { useMemo, useState } from 'react';
import { useQuery } from 'react-query';
import { message, Select, Spin } from 'antd';
import { ApexOptions } from 'apexcharts';
import { getEmailLogsForGraph } from '../../../services/logs';
import { getMonthDaysPadded } from '../../../utils/dashboard.utils';

const ReactApexChart = dynamic(() => import('react-apexcharts'), {
  ssr: false,
});

function EmailLogsGraphs() {
  const [duration, setDuration] = useState<string>('Year');

  const { data: emailLogs, isLoading } = useQuery(
    ['get-email-logs', duration],
    () => getEmailLogsForGraph(duration),
    {
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
    },
  );

  // Generate ordered periods for X-axis based on duration
  const getPeriods = (dr: string): string[] => {
    if (dr === 'Year') {
      return [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'May',
        'Jun',
        'Jul',
        'Aug',
        'Sep',
        'Oct',
        'Nov',
        'Dec',
      ];
    }
    if (dr === 'Month') return getMonthDaysPadded();

    return ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  };

  const chartData = useMemo(() => {
    if (!emailLogs?.data) return null;

    const periods = getPeriods(duration);

    const periodStatusMap: Record<string, Record<string, number>> = {};
    emailLogs?.data?.forEach((item: any) => {
      let periodLabel = '';
      const period = new Date(item?.period);

      if (duration === 'Year') {
        periodLabel = period?.toLocaleString('default', { month: 'short' });
      } else if (duration === 'Month') {
        periodLabel = String(period?.getDate())?.padStart(2, '0');
      } else {
        periodLabel = period?.toLocaleString('en-US', { weekday: 'short' });
      }

      if (!periodStatusMap[periodLabel]) {
        periodStatusMap[periodLabel] = { SENT: 0, PENDING: 0, FAILED: 0 };
      }
      periodStatusMap[periodLabel][item?.status] = Number(item?._count);
    });

    return {
      categories: periods,
      series: [
        {
          name: 'Email Sent',
          data: periods?.map((p) => periodStatusMap[p]?.SENT ?? 0),
        }, {
          name: 'Email Pending',
          data: periods?.map((p) => periodStatusMap[p]?.PENDING ?? 0),
        },
        {
          name: 'Email Failed',
          data: periods?.map((p) => periodStatusMap[p]?.FAILED ?? 0),
        },

      ],
    };
  }, [emailLogs, duration]);

  const options = {
    chart: { stacked: true, toolbar: { show: false } },
    plotOptions: {
      bar: {
        horizontal: false,
        columnWidth: '30%',
        borderRadius: 5,
        // borderRadiusWhenStacked: 'first',
      },
    },
    colors: ['#00C7BE', '#FF6633', '#FFCC00'],
    dataLabels: { enabled: false },
    legend: {
      position: 'top',
      horizontalAlign: 'right',
      markers: {
        shape: 'circle',
      },
    },
    xaxis: { categories: chartData?.categories, labels: { rotate: -45 } },
    yaxis: { labels: { formatter: (val: any) => `${val?.toFixed(0)}` } },
    tooltip: { shared: true, intersect: false },
    grid: { strokeDashArray: 4 },
  };

  return (
    <div className="flex justify-center items-center h-[300px] w-full bg-white px-[10px] py-[20px] rounded-[21px] shadow-sm border-[1px] border-solid border-[#8E8E93]">
      {isLoading ? (
        <div className="flex justify-center items-center w-full h-[230px]">
          <Spin />
        </div>
      ) : (
        <div className="w-full h-full flex flex-col items-center">
          <div className="w-full flex justify-between items-start pl-[10px]">
            <h3 className="text-[18px] leading-[22px] font-bold text-text_black_70 tablet:text-[16px] tablet:leading-[20px] mobile:text-[14px] mobile:leading-[18px]">
              Email Logs
            </h3>
            <Select
              value={duration}
              onChange={(e) => setDuration(e)}
              className="w-[100px] h-[32px] tablet:h-[29px] mobile:h-[27px] border-none !bg-[#F8F8FF] !rounded-[20px]"
              variant="borderless"
              options={[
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
          </div>
          <div className="w-full">
            {chartData && (
              <ReactApexChart
                type="bar"
                options={options as ApexOptions}
                series={chartData.series}
                height={230}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default EmailLogsGraphs;
