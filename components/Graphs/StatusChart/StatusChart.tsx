/* eslint-disable @typescript-eslint/dot-notation */
/* eslint-disable quote-props */
/* eslint-disable react/react-in-jsx-scope */
import { useRef, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useQuery } from 'react-query';
import { otherStatusSlots } from '../../../services/graph';

// eslint-disable-next-line import/no-extraneous-dependencies
const Pie = dynamic<any>(
  () => import('@ant-design/plots').then((mod) => mod.Pie),
  {
    ssr: false, // disable server-side rendering for this component
  },
);

function StatusChart() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [chartSize, setChartSize] = useState({ width: 0, height: 0 });

  const { data } = useQuery(['other-status-slot'], () => otherStatusSlots());

  useEffect(() => {
    const handleResize = () => {
      if (containerRef.current) {
        const { clientWidth, clientHeight } = containerRef.current;
        setChartSize({ width: clientWidth, height: clientHeight });
      }
    };

    handleResize();

    const resizeObserver = new ResizeObserver(() => handleResize());
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      if (containerRef.current) {
        // eslint-disable-next-line react-hooks/exhaustive-deps
        resizeObserver.unobserve(containerRef?.current);
      }
    };
  }, []);

  const status = [
    "COMPLETE",
    "TEACHER_NO_SHOW",
    "UNAVAILABLE",
    "INCOMPLETE",
    "STUDENT_NO_SHOW",
  ];

  const pieChartData = status?.map((st) => {
    const findStatus = data?.counts?.find((item: any) => item?.status === st);
    return {
      Slot: st.replaceAll('_', ' '),
      Value: findStatus?.count || 0,
    };
  }) || [];

  const configG2 = {
    data: pieChartData,
    angleField: 'Value',
    colorField: 'Slot',
    paddingRight: 0,
    paddingLeft: 0,

    tooltip: ['Slot', 'Value'],
    scale: {
      color: {
        palette: [
          '#D363FF',
          '#A60303',
          '#45214A',
          '#F28705',
          '#506266',
        ],
        opacity: 0.5,
      },
    },
    legend: false,
    width: chartSize.width,
    height: 290,
  };

  return (
    <div
      ref={containerRef}
      className="w-full h-[365px] bg-white rounded-[21px] flex justify-center items-center flex-row flex-wrap"
    >
      <div className="w-full pl-5 py-3 font-[700] text-[18] !text-text_color">
        <h2>Statuses</h2>
      </div>
      <Pie {...configG2} className="w-full" />
    </div>
  );
}

export default StatusChart;
