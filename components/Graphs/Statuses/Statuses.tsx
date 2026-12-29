/* eslint-disable no-underscore-dangle */
/* eslint-disable react-hooks/exhaustive-deps */
import dynamic from 'next/dynamic';

import React, { useState } from 'react';
import { useQuery } from 'react-query';
import {
 Col, message, Row, Select, Spin,
} from 'antd';
import { getStudentStatuses } from '../../../services/graphs';

const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

function Statuses() {
  const [duration, setDuration] = useState<string>('Week');

  const { data: getStudentDemo, isLoading } = useQuery(
    ['get-student-statuses', duration],
    () => getStudentStatuses(duration),
    {
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
    },
  );

  // Prepare chart data
  const totalDemos = getStudentDemo?.allDemos?.reduce(
      (acc: number, cur: any) => acc + Number(cur?._count || 0),
      0,
    ) || 0;

  const convertedDemos = getStudentDemo?.convertedDemos?.reduce(
      (acc: number, cur: any) => acc + Number(cur?._count || 0),
      0,
    ) || 0;

  const chartLabels = ['Demo Classes', 'Converted Demos'];
  const chartSeries = [totalDemos, convertedDemos];
  const chartColors = ['#009688', '#FF7043'];

  const options = {
    chart: {
      type: 'pie' as const,
    },
    labels: chartLabels,
    colors: chartColors,
    legend: { show: false },
    dataLabels: {
    enabled: false,
  },
  };

  return (
    <div className="flex justify-center items-center h-[300px] w-full bg-white p-[10px] rounded-[21px] shadow-sm border-[1px] border-solid border-[#8E8E93]">
      {isLoading ? (
        <div className="flex justify-center items-center w-full h-[300px]">
          <Spin />
        </div>
      ) : (
        <div className="w-full h-full flex flex-col items-center">
          <div className="w-full flex justify-between items-start pl-[10px]">
            <h3 className="text-[18px] leading-[22px] font-bold text-text_black_70">
              Demo
            </h3>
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
          <div className="flex flex-col items-center justify-center w-full h-full">
            <div className="h-[180px] max-w-[180px]">
              <Chart
                options={options}
                series={chartSeries}
                type="pie"
                width={180}
                height={180}
              />
            </div>
            {/* Custom Legend */}
            <Row className="w-full px-2 space-y-2">
              <Col
                xs={20}
                sm={20}
                md={20}
                lg={20}
                xl={20}
                className="flex items-center gap-2"
              >
                <div className="w-[10px] h-[10px] bg-[#009688] rounded-full" />
                <span className="text-[13px] font-medium text-text_black_70">
                  Demo Classes
                </span>
              </Col>
              <Col xs={4} sm={4} md={4} lg={4} xl={4} className="text-right">
                <span className="text-[14px] font-medium text-text_black_70">
                  {' '}
                  {totalDemos}
                </span>
              </Col>

              <Col
                xs={20}
                sm={20}
                md={20}
                lg={20}
                xl={20}
                className="flex items-center gap-2"
              >
                <div className="w-[10px] h-[10px] bg-[#FF7043] rounded-full" />
                <span className="text-[13px] font-medium text-text_black_70">
                  Converted Demos
                </span>
              </Col>
              <Col xs={4} sm={4} md={4} lg={4} xl={4} className="text-right">
                <span className="text-[14px] font-medium text-text_black_70">
                  {' '}
                  {convertedDemos}
                </span>
              </Col>
            </Row>
          </div>
        </div>
      )}
    </div>
  );
}

export default Statuses;
