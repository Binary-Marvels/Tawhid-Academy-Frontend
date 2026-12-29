import React from 'react';
import dynamic from 'next/dynamic';

const Area = dynamic(
  // eslint-disable-next-line import/no-extraneous-dependencies
  () => import('@ant-design/plots').then((mod) => mod.Area),
  {
    ssr: false,
  },
);

function ActiveStds() {
  const data = [
    { date: 'Jul 1', type: 'students', value: 100 },
    { date: 'Jul 2', type: 'students', value: 120 },
    { date: 'Jul 3', type: 'students', value: 150 },
    { date: 'Jul 4', type: 'students', value: 40 },
    { date: 'Jul 5', type: 'students', value: 70 },
    { date: 'Jul 6', type: 'students', value: 90 },
    { date: 'Jul 7', type: 'students', value: 240 },
    { date: 'Jul 1', type: 'demos', value: 50 },
    { date: 'Jul 2', type: 'demos', value: 60 },
    { date: 'Jul 3', type: 'demos', value: 100 },
    { date: 'Jul 4', type: 'demos', value: 80 },
    { date: 'Jul 5', type: 'demos', value: 90 },
    { date: 'Jul 6', type: 'demos', value: 100 },
    { date: 'Jul 7', type: 'demos', value: 60 },
  ];

  const gradStudents = 'linear-gradient(270deg, #045c57 100%,#138079 70%,#198c86 50%, #d5dde3 0%)';
  const gradDemos = 'l(270) 0:#ffffff 1:#f8c4d3';
  const enhancedData = data.map((item) => ({
    ...item,
    color: item.type === 'demos' ? gradStudents : gradDemos,
  }));
  const config = {
    data: enhancedData,
    xField: 'date',
    yField: 'value',
    style: {
      fill: gradStudents,
    },

    seriesField: 'type',

    // line: {
    //   style: {
    //     // stroke: 'darkgreen',
    //     strokeWidth: 1,
    //   },
    // },
  };
  return (
    <div className="w-full">

      <Area {...config} className="max-h-[400px] w-full" />
    </div>
  );
}

export default ActiveStds;
