/* eslint-disable react-hooks/exhaustive-deps */
import dynamic from 'next/dynamic';
import React, {
  useCallback, useEffect, useRef, useState,
} from 'react';
import { useQuery } from 'react-query';
import dayjs from 'dayjs';
import { Spin } from 'antd';
import { getTeacherSalaries } from '../../../services/graphs';

const Column = dynamic<any>(
  // eslint-disable-next-line import/no-extraneous-dependencies
  () => import('@ant-design/plots').then((mod) => mod.Column),
  {
    ssr: false, // disable server-side rendering for this component
  },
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

function ColumnGraphs() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [containerWidth, setContainerWidth] = useState<number>(0);

  const handleResize = useCallback(
    debounce(() => {
      if (containerRef.current) {
        setContainerWidth(containerRef.current.offsetWidth);
      }
    }, 200),
    [],
  );

  const { data } = useQuery(['get-teachers-salaries'], () => getTeacherSalaries());

  useEffect(() => {
    const resizeObserver = new ResizeObserver(handleResize);
    if (containerRef.current) {
      resizeObserver.observe(containerRef.current);
    }

    handleResize(); // Initial size set

    return () => {
      if (containerRef.current) {
        resizeObserver.unobserve(containerRef.current);
      }
    };
  }, [handleResize]);

  const teacherSalaries = data?.salaries
    && data?.salaries?.map((item: any) => ({
      month: item?.month && dayjs(item?.month)?.format('MMM'),
      ...(item?.totalSalary !== 0 ? { value: Number(item?.totalSalary.toFixed(2)) } : { value: 0 }),
    }));

  const config = {
    data: teacherSalaries,
    xField: 'month',
    yField: 'value',
    style: {
      fill: '#fe7244',
      radiusTopLeft: 5,
      radiusTopRight: 5,
    },
    width: containerWidth,
    legend: {},
    height: 290,
  };

  return (
    <div className="flex justify-center items-center w-full  bg-[#fcfcfc] min-h-[300px] p-[10px] rounded-[21px]">
      {teacherSalaries && teacherSalaries?.length > 0 ? (
        <div ref={containerRef} className="w-full flex flex-col items-center">
          <div className="w-full pl-5 py-3 font-[700] text-[18] !text-text_color">
            <h2>Teachers Salary</h2>
          </div>
          <Column {...config} className="max-h-[300px] w-full m-auto" />
        </div>
      ) : (
        <div ref={containerRef} className="flex justify-center items-center text-center w-full  h-[300px]">
          <Spin style={{
            width: '100%', height: "100%", display: "flex", justifyContent: "center", alignItems: "center",
          }}
          />
        </div>
      )}
    </div>
  );
}

export default ColumnGraphs;
