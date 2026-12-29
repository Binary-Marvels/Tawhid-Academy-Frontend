/* eslint-disable react/react-in-jsx-scope */
/* eslint-disable import/no-extraneous-dependencies */
import dynamic from 'next/dynamic';
import { useRef, useEffect, useState } from 'react';
import { useQuery } from 'react-query';
import { completeRCD } from '../../../services/graph';

const Pie = dynamic<any>(
  () => import('@ant-design/plots').then((mod) => mod.Pie),
  {
    ssr: false,
  },
);

function CompletedClasses() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [chartSize, setChartSize] = useState({ width: 0, height: 0 });

  const { data } = useQuery(['complete-rcd'], () => completeRCD());

  useEffect(() => {
    const handleResize: any = () => {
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
        resizeObserver.unobserve(containerRef.current);
      }
    };
  }, []);
  const completedClasses = {
    data: data?.counts?.map((item: any) => ({
      Slot: item?.slotType?.replaceAll('_', ' '),
      Completed: item?.count,
    })),
    angleField: 'Completed',
    paddingRight: 0,
    paddingLeft: 0,
    innerRadius: 0.6,
    colorField: 'Slot',
    tooltip: ['Slot', 'Completed'],
    scale: {
      color: { palette: ['#0755BA', '#29CC39', '#CC7429'], opacity: 0.5 },
    },
    legend: false,
    width: chartSize.width,
    height: 140,
  };

  return (
    <div
      ref={containerRef}
      className="w-full min-h-[165px] h-full bg-white rounded-[21px] flex justify-center items-center flex-wrap flex-row"
    >
      <div className="w-full pl-5 pt-3 font-[700] text-[1] !text-text_color">
        <h3>Complete Slots</h3>
      </div>
      <Pie {...completedClasses} className="w-full" />
    </div>
  );
}

export default CompletedClasses;
