import { DatePicker, message, Spin } from 'antd';
import dayjs from 'dayjs';
import dynamic from 'next/dynamic';
import React, { useState } from 'react';
import { useQuery } from 'react-query';
import { DownOutlined } from '@ant-design/icons';
import { getTeacherSalaries } from '../../../services/graphs';

const Bar = dynamic(
  () => import('@ant-design/plots').then((mod) => mod.Column),
  {
    ssr: false,
    loading: () => (
      <div className="flex justify-center items-center w-full h-[230px]">
        <Spin />
      </div>
    ),
  },
);

function TeacherSalaryGraph() {
  const [selectedYear, setSelectedYear] = useState<any>(dayjs());

  const { data, isLoading } = useQuery(
    [
      'get-teachers-salaries',
      selectedYear ? selectedYear.year() : dayjs().year(),
    ],
    () => getTeacherSalaries(selectedYear),
    {
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
    },
  );

  const formattedData = data?.salaries?.map((item: any) => ({
    month: dayjs(item?.month)?.format('MMM'),
    totalSalary: item?.totalSalary,
  }));

  const config = {
    data: formattedData || [],
    xField: 'month',
    yField: 'totalSalary',
    xAxis: {
      label: {
        style: {
          fill: '#000000', // Set X-axis label text color to black
          fontSize: 9,
        },
      },
      line: {
        style: {
          stroke: '#000000', // X-axis line color
        },
      },
      tickLine: {
        style: {
          stroke: '#000000', // Tick line color
        },
      },
    },
    yAxis: {
      label: {
        style: {
          fill: '#000000', // Set Y-axis label text color to black
          fontSize: 12,
        },
        formatter: (v: number) => (v >= 1000 ? `${v / 1000}K` : `${v}`),
      },
      line: {
        style: {
          stroke: '#000000', // Y-axis line color
        },
      },
      tickLine: {
        style: {
          stroke: '#000000', // Tick line color
        },
      },
    },
    style: {
      fill: '#029385',
      radiusTopLeft: 20,
      radiusTopRight: 20,
    },
  };

  return (
    <div className="flex justify-center items-center h-[300px] w-full bg-white p-[10px] rounded-[21px] shadow-sm border-[1px] border-solid border-[#8E8E93]">
      {isLoading ? (
        <div className="flex justify-center items-center w-full h-[230px]">
          <Spin />
        </div>
      ) : (
        <div className="flex justify-center items-center h-full w-full flex-col">
          <div
            style={{ borderBottom: '2px solid #F5F6F7' }}
            className="flex justify-center items-center w-full pb-2"
          >
            <div className="flex justify-start items-center w-full !text-text_black_70 font-[700] text-[18px] pl-[10px]">
              Teacher Salary
            </div>
            <div>
              <DatePicker
                picker="year"
                onChange={(date) => setSelectedYear(date)}
                value={selectedYear}
                style={{ width: 120 }}
                suffixIcon={<DownOutlined />}
                className="rounded-[20px] !bg-[#F8F8FF] !w-[99px] !h-[29px] px-[16px] py-[10px] !border-none !text-[14px] !leading-[16px] customDropDown"
              />
            </div>
          </div>
          <div className="w-full">
            <Bar {...config} className="!h-[230px] w-full m-auto" />
          </div>
        </div>
      )}
    </div>
  );
}

export default TeacherSalaryGraph;
