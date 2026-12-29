/* eslint-disable no-underscore-dangle */
// components/RadialBarChart.js
import React, {
 useCallback, useEffect, useRef, useState,
} from 'react';
import dynamic from 'next/dynamic';
import { useQuery } from 'react-query';
import dayjs from 'dayjs';
import { Spin } from 'antd';
import { getuserByRole } from '../../../services/graphs';

const RadialBar = dynamic<any>(
  () => import('@ant-design/plots').then((mod) => mod.RadialBar),
  { ssr: false },
);

type DebouncedFunction<T extends (...args: any[]) => any> = (
  ...args: Parameters<T>
) => void;

function debounce<T extends (
...args: any[]) => any>(
  func: T,
  wait: number,
): DebouncedFunction<T> {
  let timeout: ReturnType<typeof setTimeout> | undefined;

  // eslint-disable-next-line func-names
  return function (this: ThisParameterType<T>, ...args: Parameters<T>): void {
    const context = this;
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(context, args), wait);
  };
}
function RadialBarChart() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const handleResize = useCallback(
    debounce(() => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth);
      }
    }, 200),
    [],
  );
  const { data: getUser } = useQuery(['get-users'], () => getuserByRole(), {
    select: (res: any) => {
      // Transform the data here
      const transformedData = res
        && res?.map((item: any) => ({
          year:
            item?._max?.createdAt
            && dayjs(item?._max?.createdAt).format('YYYY'),
          value: item?._count,
          User: item?.role?.replaceAll('_', ' '),
        }));
      return transformedData;
    },
  });

  useEffect(() => {
    const resizeObserver = new ResizeObserver(handleResize);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    handleResize(); // Initial size set

    return () => {
      if (containerRef.current) {
        // eslint-disable-next-line react-hooks/exhaustive-deps
        resizeObserver.unobserve(containerRef.current);
      }
    };
  }, [handleResize]);
  const config = {
    data: getUser,
    xField: 'year',
    yField: 'value',
    stack: true,
    maxAngle: 270,
    width: containerWidth,
    colorField: 'User',
    legend: false,
    tooltip: ['User', 'value'],
    height: 290,
  };
  return (
    <div className="flex justify-center items-center w-full bg-[#fcfcfc] p-[10px] min-h-[300px] rounded-[21px]">
      {getUser && getUser?.length > 0 ? (
        <div ref={containerRef} className="w-full flex flex-col items-center">
          <div className="w-full pl-5 py-3 font-[700] text-[18] !text-text_color">
            <h2>
              User By Role
            </h2>
          </div>
          <RadialBar {...config} className="max-h-[300px] w-full m-auto" />
        </div>
      ) : (
        <div
          ref={containerRef}
          className="flex justify-center items-center w-full h-[300px]"
        >
          <Spin
            style={{
              width: '100%',
              height: '100%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          />
        </div>
      )}
    </div>
  );
}

export default RadialBarChart;
