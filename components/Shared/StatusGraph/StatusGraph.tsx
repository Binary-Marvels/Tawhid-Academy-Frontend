/* eslint-disable no-underscore-dangle */
import React, { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Button, Image, Popover, Select,
} from 'antd';
import { useQuery } from 'react-query';
import dayjs from 'dayjs';
import { getDashboardStatus } from '../../../services/dashboard';

const ReactApexChart: any = dynamic(() => import('react-apexcharts'), {
  ssr: false,
});

function StatusGraph() {
  const [fontBold, setFontBold] = useState('Year');
  const [startDate, setStartDate] = useState<string>();
  const [endDate, setEndDate] = useState<string>();

  const { data: statusData, isLoading } = useQuery(
    ['getStatus', fontBold, startDate, endDate],
    () => getDashboardStatus({
      startDate,
      endDate,
    }),
  );

  const [chartData, setChartData] = useState({
    options: {
      chart: {
        id: 'horizontal-bar-chart',
        type: 'bar',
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
      },
      plotOptions: {
        bar: {
          horizontal: true,
          distributed: true,
          borderRadius: 6,
          barHeight: 20,
        },
      },
      dataLabels: {
        enabled: false,
      },
      xaxis: {
        categories: [],
        labels: {
          show: true,
        },
        axisBorder: {
          show: false,
        },
      },
      grid: {
        show: false,
      },
      colors: [
        '#D363FF',
        'rgb(80, 98, 102)',
        '#A60303',
        '#45214A',
        '#F28705',
      ],
    },
    series: [
      {
        name: 'classes',
        data: [],
      },
    ],
  });

  useEffect(() => {
    if (statusData && !isLoading) {
      const categories = statusData?.allStatusCounts?.map((item: any) => item?.status?.replaceAll('_', ' ').replaceAll('NO SHOW', 'NS'));

      // ?.replaceAll('No Show', 'NS')
      const data = statusData?.allStatusCounts?.map(
        (item: any) => item?._count?._all,
      );

      setChartData((prevState: any) => ({
        ...prevState,
        options: {
          ...prevState.options,
          xaxis: { ...prevState?.options?.xaxis, categories },
        },
        series: [{ name: 'classes', data }],
      }));
    }
    return () => { };
  }, [statusData, isLoading]);

  useEffect(() => {
    if (fontBold === 'Month') {
      const firstDayOfMonth = dayjs().subtract(1, 'month').toISOString();
      setStartDate(firstDayOfMonth);
      const lastDayOfMonth = dayjs().endOf('day').toISOString();
      setEndDate(lastDayOfMonth);
    } else if (fontBold === 'Week') {
      const firstDayOfWeek = dayjs()
        .subtract(1, 'week')
        .startOf('day').add(1, 'day')
        .toISOString();

      setStartDate(firstDayOfWeek);
      const lastDayOfWeek = dayjs().endOf('day').toISOString();
      setEndDate(lastDayOfWeek);
    } else {
      const firstDayOfYear = dayjs().subtract(1, 'year').toISOString();
      setStartDate(firstDayOfYear);
      const lastDayOfYear = dayjs().endOf('day').toISOString();
      setEndDate(lastDayOfYear);
    }

    // if (fontBold === 'Month') {
    //   const firstDayOfMonth = dayjs().startOf('month').toISOString();
    //   setStartDate(firstDayOfMonth);
    //   const lastDayOfMonth = dayjs().endOf('month').toISOString();
    //   setEndDate(lastDayOfMonth);
    // } else if (fontBold === 'Week') {
    //   const firstDayOfWeek = dayjs()
    //     .startOf('week')
    //     .add(1, 'day')
    //     .toISOString();
    //   setStartDate(firstDayOfWeek);
    //   const lastDayOfWeek = dayjs().endOf('week').add(1, 'day').toISOString();
    //   setEndDate(lastDayOfWeek);
    // } else {
    //   const firstDayOfYear = dayjs().startOf('year').toISOString();
    //   setStartDate(firstDayOfYear);
    //   const lastDayOfYear = dayjs().endOf('year').toISOString();
    //   setEndDate(lastDayOfYear);
    // }
  }, [fontBold]);

  const handleClick = (value: string) => {
    setFontBold(value);

    // Assuming statusData needs to be transformed for the chart:
    if (statusData && statusData?.allStatusCounts) {
      const categories = statusData?.allStatusCounts?.map(
        (item: any) => item.status,
      );
      const data = statusData?.allStatusCounts?.map(
        (item: any) => item._count._all,
      );

      setChartData((prevState: any) => ({
        ...prevState,
        options: {
          ...prevState.options,
          xaxis: { ...prevState.options.xaxis, categories },
        },
        series: [
          {
            name: 'classes',
            data,
          },
        ],
      }));
    }
  };

  const content = (
    <div>
      <Button
        type="link"
        className="flex justify-center items-center cursor-pointer"
      >
        Export graph
      </Button>
    </div>
  );

  return (
    <div className="flex justify-center items-center w-full bg-white p-[10px]  rounded-[21px]">
      <div
        id="chart"
        className="flex justify-center items-center w-full flex-col"
      >
        <div
          style={{ borderBottom: '2px solid #F5F6F7' }}
          className="flex justify-center items-center w-full  "
        >
          <div className="flex justify-start items-center w-full !text-text_color font-[700] text-[16px] pl-[10px] ">
            Status
          </div>
          <div className="tablet:hidden   ">
            <div className="flex justify-center items-center w-full  ">
              <Button
                type="link"
                onClick={() => handleClick('Week')}
                className={
                  fontBold === 'Week'
                    ? 'flex justify-center items-center  w-full text-[14px] font-[900]  !text-primary_color border-hidden  hover:!text-primary_color'
                    : 'flex justify-center items-center w-full !text-[14px] font-[900]  border-hidden  hover:!text-primary_color text-text_color'
                }
              >
                Week
              </Button>
              <Button
                type="link"
                onClick={() => handleClick('Month')}
                className={
                  fontBold === 'Month'
                    ? 'flex justify-center items-center w-full !text-[14px] font-[900] !text-primary_color border-hidden  hover:!text-primary_color'
                    : 'flex justify-center items-center w-full !text-[14px] font-[900]  border-hidden hover:!text-primary_color !text-text_color'
                }
              >
                Month
              </Button>
              <Button
                onClick={() => handleClick('Year')}
                className={
                  fontBold === 'Year'
                    ? 'flex justify-center items-center w-full  text-[14px] font-[900]  !text-primary_color  hover:!text-primary_color   border-hidden  shadow-white'
                    : 'flex justify-center items-center w-full  !text-[14px] font-[900]  border-hidden  hover:!text-primary_color  !text-text_color'
                }
                type="link"
              >
                Year
              </Button>
            </div>
          </div>
          <div className="tablet:block    hidden">
            <Select
              defaultValue="Month"
              style={{ width: 120 }}
              onChange={(e) => handleClick(e)}
              options={[
                { value: 'Today', label: ' Today' },
                { value: 'Week', label: 'Week' },
                { value: 'Month', label: 'Month' },
              ]}
            />
          </div>

          <Popover content={content} trigger="click">
            <Button
              className="flex justify-end items-center w-[100px] cursor-pointer "
              type="link"
            >
              <Image
                src="/assets/icons/other.svg"
                alt="false"
                preview={false}
                width={4}
              />
            </Button>
          </Popover>
        </div>
        <div className="w-full">
          <ReactApexChart
            options={chartData.options}
            series={chartData.series}
            type="bar"
            height={300}
          />
        </div>
      </div>
    </div>
  );
}

export default StatusGraph;
