import React, {
 useEffect, useMemo, useRef, useState,
} from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/router';
import {
 Button, Card, Empty, Spin, message,
} from 'antd';
import type { ApexOptions } from 'apexcharts';
import { useQuery } from 'react-query';
import { getMonthlyAssessment } from '../../../services/teacherEvaluation';
import { getLoginUser } from '../../../utils/loginUser';

const ReactApexChart = dynamic(() => import('react-apexcharts'), {
  ssr: false,
});

const COLORS = ['#7FC9C0', '#FF9E9E', '#FCC896'];

const AXIS_MAX = 100;

// total card height (header + chart). Change this to resize the card.
const CARD_HEIGHT = 404;

const EVALUATION_ROLES = ['ADMIN', 'HR', 'LMS_MANAGER', 'TEACHER'];

interface MonthlyAssessmentProps {
  teacherUserId: number | null | undefined;
  teacherId: number | null | undefined;
  teacherName: string;
}

function MonthlyAssessment({ teacherUserId, teacherId, teacherName }: MonthlyAssessmentProps) {
  const router = useRouter();
  const { loginUserRole } = getLoginUser();

  const { data, isFetching, isError } = useQuery(
    ['teacher-monthly-assessment', teacherUserId],
    () => getMonthlyAssessment({ teacherUserId: teacherUserId! }),
    {
      enabled: !!teacherUserId,
      refetchOnWindowFocus: false,
      onError: (err: any) => {
        message.error(err?.response?.data?.message || 'Could not load monthly assessment scores.');
      },
    },
  );

  const series = useMemo(
    () => (data?.types ?? []).map((name, i) => ({
        name,
        data: (data?.months ?? []).map((m) => m.values[i] ?? 0),
      })),
    [data],
  );

  const categories = useMemo(() => (data?.months ?? []).map((m) => m.label.split(' ')), [data]);

  const wrapRef = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  const { width } = size;

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return undefined;
    const observer = new ResizeObserver(([entry]) => setSize({
      width: entry.contentRect.width,
      height: entry.contentRect.height,
    }));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const monthsCount = data?.months?.length || 12;
  const isSmall = width > 0 && width < 640;
  const columnPercent = isSmall ? 0.6 : 0.45;

  // approx. bar width = (plot width / months) * column width; the radius can't exceed half of it
  const barWidth = (Math.max(0, width - 50) / monthsCount) * columnPercent;
  const barRadius = Math.max(2, Math.min(14, Math.floor(barWidth / 2) - 1));

  const options: ApexOptions = {
    chart: {
      type: 'bar',
      stacked: true,
      toolbar: { show: false },
      zoom: { enabled: false },
      fontFamily: 'inherit',
    },
    colors: COLORS,
    plotOptions: {
      bar: {
        columnWidth: `${columnPercent * 100}%`,
        borderRadius: barRadius,
        borderRadiusApplication: 'end',
        borderRadiusWhenStacked: 'last',
      },
    },
    dataLabels: { enabled: false },
    stroke: { show: false },
    legend: {
      show: true,
      position: 'top',
      horizontalAlign: 'right',
      fontSize: '12px',
      labels: { colors: '#6b7280' },
      markers: { size: 5, shape: 'circle' } as any,
      itemMargin: { horizontal: 8, vertical: 0 },
      showForSingleSeries: true,
      showForNullSeries: true,
      showForZeroSeries: true,
    },
    xaxis: {
      categories: categories as unknown as string[],
      axisBorder: { show: false },
      axisTicks: { show: false },
      labels: {
        style: { colors: '#6b7280', fontSize: '12px' },
      },
    },
    yaxis: {
      min: 0,
      max: AXIS_MAX,
      tickAmount: 5,
      labels: {
        style: { colors: '#6b7280', fontSize: '13px' },
        formatter: (value: number) => `${Math.round(value)}%`,
      },
    },
    grid: {
      borderColor: '#eee',
      strokeDashArray: 0,
      xaxis: { lines: { show: false } },
      yaxis: { lines: { show: true } },
    },
    tooltip: {
      shared: true,
      intersect: false,
      x: {
        // "Sep 2026 · 56/80 (70%)"
        formatter: (_value: any, opts?: any) => {
          const month = data?.months?.[opts?.dataPointIndex];
          if (!month) return '';
          return month.maxScore
            ? `${month.label} · ${month.score}/${month.maxScore} (${month.percent}%)`
            : `${month.label} · No assessment`;
        },
      },
      y: { formatter: (value: number) => `${value}%` },
    },
  };

  return (
    <Card
      title={(
        <div className="flex justify-between items-center">
          <span className="font-semibold">Monthly Assessment Scores</span>
          {EVALUATION_ROLES.includes(loginUserRole || '') && (
            <Button
              onClick={() => router.push({
                pathname: '/teacher-evaluations',
                query: teacherUserId && teacherId
                  ? { teacherUserId, teacherId, teacherName }
                  : {},
              })}
              className="!h-[30px] !px-[15px] !rounded-[10px] !border-[#8E8E93] !text-[13px] !text-black"
            >
              View all
            </Button>
          )}
        </div>
      )}
      style={{
        borderRadius: 16,
        height: CARD_HEIGHT,
        display: 'flex',
        flexDirection: 'column',
      }}
      styles={{ body: { flex: 1, minHeight: 0, padding: 16 } }}
    >
      <div ref={wrapRef} style={{ position: 'relative', height: '100%' }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          {isFetching && (
            <div
              className="flex items-center justify-center"
              style={{
                position: 'absolute',
                inset: 0,
                zIndex: 1,
                background: 'rgba(255,255,255,0.6)',
              }}
            >
              <Spin />
            </div>
          )}

          {data?.months?.length ? (
            <ReactApexChart
              type="bar"
              series={series}
              options={options}
              height={Math.max(size.height - 15, 150)}
              width="100%"
            />
          ) : (
            <div className="flex items-center justify-center h-full">
              {!isFetching && (
                <Empty
                  description={
                    isError ? 'Could not load monthly assessment scores' : 'No assessments yet'
                  }
                />
              )}
            </div>
          )}
        </div>
      </div>
    </Card>
  );
}

export default MonthlyAssessment;
