/* eslint-disable max-len */
import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import { Select, Spin } from 'antd';
import { useQuery } from 'react-query';
import dayjs from 'dayjs';
import { getCompleteSlots } from '../../../services/dashboard';
import { useStore } from '../../../store/store';
import {
  getMonthDaysStartingFromNextDay,
  getMonthsStartingFromNextMonth,
  getWeekDaysStartingFromNextDay,
} from '../../../utils/dashboard.utils';
import { createUtcStringFromDateAndTime } from '../../../utils/timezone.utils';

const ReactApexChart = dynamic(() => import('react-apexcharts'), {
  ssr: false,
});

const slotTypeColors: any = {
  REGULAR: '#FFA500', // Orange
  DEMO: '#20B2AA', // Teal/Turquoise
  COVER_UP: '#FFD700', // Yellow/Gold
};

function ClassesCompleteGraph() {
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);

  const [duration, setDuration] = useState<string>('Week');
  const [chartData, setChartData] = useState<{
    options: any;
    series: any;
  }>({
    options: {
      chart: {
        id: 'area-chart',
        type: 'area',
        height: 280,

        animations: {
          enabled: true,
          easing: 'easeinout',
          speed: 800,
          animateGradually: {
            enabled: true,
            delay: 150,
          },
          dynamicAnimation: {
            enabled: true,
            speed: 350,
          },
        },
        zoom: {
          enabled: false,
        },
        toolbar: {
          show: false,
        },
        background: 'transparent',
        fontFamily: 'inherit',
      },
      stroke: {
        curve: 'smooth',
        width: 2.5,
      },
      fill: {
        type: 'gradient',
        gradient: {
          shadeIntensity: 1,
          type: 'vertical',
          opacityFrom: 0.4,
          opacityTo: 0.05,
          stops: [0, 100],
        },
      },
      xaxis: {
        categories: [0, 1, 2, 3, 4, 5, 6],
      },
      yaxis: [
        {
          opposite: false,
        },
      ],
      plotOptions: {
        bar: {
          horizontal: false,
          borderRadius: 10,
          borderRadiusApplication: 'end',
        },
      },
      dataLabels: {
        enabled: false,
      },
      grid: {
        show: true,
        borderColor: '#F5F5F5',
        strokeDashArray: 0,
        position: 'back',
        xaxis: {
          lines: {
            show: false,
          },
        },
        yaxis: {
          labels: {
            style: {
              colors: '#8E8E93',
              fontSize: '12px',
              fontWeight: '400',
            },
            formatter(val: number) {
              return `${(val / 1000).toFixed(0)}k`;
            },
            offsetX: -8,
          },

          axisBorder: {
            show: false,
          },
          axisTicks: {
            show: false,
          },
        },
        padding: {
          top: 0,
          right: 0,
          bottom: 0,
          left: 0,
        },
      },
      legend: {
        show: false,
      },
      tooltip: {
        shared: true,
        intersect: false,
        y: {
          formatter(val: number) {
            return val.toLocaleString();
          },
        },
      },
    },

    series: [
      // {
      //   name: 'classes',
      //   data: [],
      // },
    ],
  });

  const { isLoading } = useQuery(
    ['complete-slots', duration],
    () => getCompleteSlots({
        duration,
        todayInUtc: createUtcStringFromDateAndTime({
          timeStr: dayjs().toISOString(),
          timezone: selectedTimezone,
        }),
      }),
    {
      onSuccess: (response: any) => {
        let xCategories: any;
        const newSeriesData: { [key: string]: number[] } = {};

        if (duration === 'Week') {
          xCategories = getWeekDaysStartingFromNextDay();

          if (!xCategories || !xCategories.length) return;

          response?.completeSlots?.forEach((item: any) => {
            const dayIndex = parseInt(item?.dayOfWeek, 10);
            if (dayIndex >= 0 && dayIndex < 7) {
              if (!newSeriesData[item?.slotType]) {
                newSeriesData[item?.slotType] = new Array(
                  xCategories.length,
                ).fill(0);
              }
              const currentDayIndex = new Date()?.getDay();
              const adjustedIndex = (dayIndex - currentDayIndex + 7) % 7;
              newSeriesData[item?.slotType][adjustedIndex] += item.slotcount;
            }
          });
        } else if (duration === 'Month') {
          xCategories = getMonthDaysStartingFromNextDay();
          if (!xCategories || !xCategories?.length) return;

          response?.completeSlots?.forEach((item: any) => {
            const dayIndex = parseInt(item.dayOfMonth, 10);
            if (dayIndex >= 1 && dayIndex <= 31) {
              if (!newSeriesData[item.slotType]) {
                newSeriesData[item.slotType] = new Array(
                  xCategories.length,
                ).fill(0);
              }
              const currentDay = new Date().getDate();
              const daysInMonth = new Date(
                new Date()?.getFullYear(),
                new Date().getMonth() + 1,
                0,
              )?.getDate();
              const adjustedIndex = (dayIndex - currentDay + daysInMonth) % daysInMonth;
              newSeriesData[item.slotType][adjustedIndex] += item.slotcount;
            }
          });
        } else if (duration === 'Year') {
          xCategories = getMonthsStartingFromNextMonth();

          if (!xCategories || !xCategories.length) return;

          response?.completeSlots?.forEach((item: any) => {
            const monthIndex = parseInt(item?.monthOfYear, 10) - 1;
            if (monthIndex >= 0 && monthIndex <= 11) {
              if (!newSeriesData[item?.slotType]) {
                newSeriesData[item?.slotType] = new Array(
                  xCategories?.length,
                )?.fill(0);
              }
              // DIRECT mapping to monthIndex (NO adjustment):
              newSeriesData[item?.slotType][monthIndex] += item.slotcount;
            }
          });
        }

        const series = Object.keys(newSeriesData).length
          ? Object.keys(newSeriesData)?.map((slotType) => ({
              name: slotType,
              data: Array.isArray(newSeriesData[slotType])
                ? newSeriesData[slotType]
                : [],
            }))
          : [
              {
                name: 'No Data',
                data: Array(
                  chartData.options?.xaxis?.categories?.length || 7,
                ).fill(0),
              },
            ];

        const colors = Object.keys(newSeriesData).map(
          (slotType) => slotTypeColors[slotType] || '#000000',
        );

        setChartData({
          options: {
            ...chartData?.options,
            xaxis: {
              categories: xCategories,
            },
            plotOptions: {
              bar: {
                ...chartData?.options?.plotOptions?.bar,
                borderRadius: duration === 'Month' ? 1 : 10,
              },
            },
            colors,
          },
          series,
        });
      },
      enabled: !!duration,
    },
  );

  return (
    <div className="flex justify-center items-center h-[300px] w-full bg-white p-[10px] !pt-[40px]  rounded-[21px] shadow-sm border-[1px] border-solid border-[#8E8E93]">
      {isLoading ? (
        <div className="flex justify-center items-center w-full h-[230px]">
          <Spin />
        </div>
      ) : (
        <div className="flex justify-center items-center h-full w-full flex-col">
          <div className="w-full flex justify-between items-start pl-[10px] ">
            <div>
              <h3 className="text-[18px] leading-[22px] font-bold text-text_black_70">
                Complete Classes
              </h3>
            </div>

            <div className="flex items-center gap-4">
              {/* Duration Selector */}
              <Select
                value={duration}
                onChange={(e) => setDuration(e)}
                className="w-[100px] border-none !bg-[#F8F8FF] !rounded-[20px]"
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
          </div>
          <div className="w-full flex justify-between items-center pt-[10px] pr-[10px]">
            <div />
            <div className="flex justify-end items-center gap-5">
              <div className="flex items-center gap-1">
                <div className="w-[14px] h-[14px] rounded-full bg-[#20B2AA]" />
                <span className="text-[12px] text-[#373d3f] font-normal">
                  Demo
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-[14px] h-[14px] rounded-full bg-[#FFA500]" />
                <span className="text-[12px] text-[#373d3f] font-normal">
                  Cover Up
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <div className="w-[14px] h-[14px] rounded-full bg-[#FFD700]" />
                <span className="text-[12px] text-[#373d3f] font-normal">
                  Regular
                </span>
              </div>
            </div>
          </div>

          <div className="w-full">
            {chartData?.options && chartData?.series && (
              <ReactApexChart
                options={chartData?.options}
                series={chartData?.series}
                type="area"
                height={230}
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default ClassesCompleteGraph;
