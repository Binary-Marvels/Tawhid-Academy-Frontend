import React, { useState } from 'react';
import dynamic from 'next/dynamic';
import {
 DatePicker, Empty, Image, Spin, message,
} from 'antd';
import type { ApexOptions } from 'apexcharts';
import dayjs from 'dayjs';
import { useQuery } from 'react-query';
import {
  AssessmentCourseScore,
  getAssessmentAnalytics,
} from '../../../services/teacherEvaluation';

const ReactApexChart = dynamic(() => import('react-apexcharts'), {
  ssr: false,
});

const SECTION_STYLES = [
  { color: '#029385', rgb: '2, 147, 133', icon: '/assets/icons/mosque.svg' },
  { color: '#F79029', rgb: '247, 144, 41', icon: '/assets/icons/tech-method.svg' },
  { color: '#FF6633', rgb: '255, 102, 51', icon: '/assets/icons/quran-memo.svg' },
  { color: '#6C5DD3', rgb: '108, 93, 211', icon: '/assets/icons/session-management.svg' },
  { color: '#2F80ED', rgb: '47, 128, 237', icon: '/assets/icons/islamic-character.svg' },
];

const GAUGE_CHART_SIZE = 261;

function SectionGauge({ course, index }: { course: AssessmentCourseScore; index: number }) {
  const {
 title, score, maxScore, percent,
} = course;
  const { color, rgb, icon } = SECTION_STYLES[index % SECTION_STYLES.length];

  const options: ApexOptions = {
    chart: {
      type: 'radialBar',
      sparkline: { enabled: true },
    },
    colors: [color],
    fill: { opacity: 1 },
    states: {
      hover: { filter: { type: 'none' } },
      active: { filter: { type: 'none' } },
    },
    plotOptions: {
      radialBar: {
        startAngle: -90,
        endAngle: 90,
        hollow: { size: '52%' },
        track: {
          background: 'rgba(217, 217, 217, 0.5)',
          strokeWidth: '100%',
          margin: 0,
        },
        dataLabels: { show: false },
      },
    },
    stroke: { lineCap: 'butt' },
  };

  return (
    <div
      className="flex flex-col items-center justify-center"
      style={{
        boxSizing: 'border-box',
        minHeight: 196,
        padding: '25px 25px 35px',
        background: `rgba(${rgb}, 0.05)`,
        border: `1px solid rgba(${rgb}, 0.07)`,
        borderRadius: 10,
      }}
    >
      <div className="flex flex-col items-center w-full" style={{ gap: 15 }}>
        <div className="flex items-center w-full" style={{ gap: 11 }}>
          <span
            className="flex items-center justify-center shrink-0"
            style={{
              width: 25,
              height: 25,
              borderRadius: 5,
              background: `rgba(${rgb}, 0.25)`,
            }}
          >
            <Image
              src={icon}
              alt=""
              width={15}
              preview={false}
              rootClassName="!flex"
              className="!block"
            />
          </span>
          <span
            style={{
              fontWeight: 700,
              fontSize: 16,
              lineHeight: '18px',
              color: '#000000',
              opacity: 0.7,
            }}
          >
            {title}
          </span>
        </div>

        <div className="relative" style={{ width: 192, height: 108.5 }}>
          <div
            className="absolute"
            style={{
              left: 96 - GAUGE_CHART_SIZE / 2,
              top: 96 - GAUGE_CHART_SIZE / 2,
              pointerEvents: 'none',
            }}
          >
            <ReactApexChart
              type="radialBar"
              series={[percent]}
              options={options}
              width={GAUGE_CHART_SIZE}
              height={GAUGE_CHART_SIZE}
            />
          </div>
          <div
            className="absolute flex flex-col items-center"
            style={{
              left: 0,
              right: 0,
              top: 59.5,
              gap: 10,
            }}
          >
            <span
              style={{
                fontWeight: 600,
                fontSize: 30,
                lineHeight: '25px',
                letterSpacing: '-2px',
                color: '#111D3C',
              }}
            >
              {`${percent}%`}
            </span>
            <span
              style={{
                fontSize: 15,
                lineHeight: '17px',
                letterSpacing: '-0.9px',
                color: '#57648D',
              }}
            >
              {`${score} / ${maxScore}`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

interface AssessmentByCourseProps {
  teacherUserId: number | null | undefined;
}

function AssessmentByCourse({ teacherUserId }: AssessmentByCourseProps) {
  const [month, setMonth] = useState<string>(dayjs().format('YYYY-MM'));

  const { data, isFetching, isError } = useQuery(
    ['teacher-assessment-analytics', teacherUserId, month],
    () => getAssessmentAnalytics({ teacherUserId: teacherUserId!, month }),
    {
      enabled: !!teacherUserId && !!month,
      refetchOnWindowFocus: false,
      onError: (err: any) => {
        message.error(err?.response?.data?.message || 'Could not load assessment analytics.');
      },
    },
  );

  return (
    <div
      className="bg-white"
      style={{
        boxSizing: 'border-box',
        padding: '25px 21px',
        border: '1px solid #f0f0f0',
        borderRadius: 16,
      }}
    >
      <div className="flex justify-between items-center" style={{ gap: 15, marginBottom: 20 }}>
        <h2 style={{
 fontWeight: 500, fontSize: 16, lineHeight: '16px', color: '#000000', margin: 0,
}}
        >
          Assessments Analytics
        </h2>
        <DatePicker
          picker="month"
          value={dayjs(month, 'YYYY-MM')}
          onChange={(date) => setMonth(date ? date.format('YYYY-MM') : '')}
          variant="filled"
          format="MMM YYYY"
          allowClear={false}
          style={{ width: 140 }}
        />
      </div>

      <Spin spinning={isFetching}>
        {data?.courses?.length ? (
          <div
            className="grid"
            style={{ gap: 20, gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))' }}
          >
            {data.courses.map((course, i) => (
              <SectionGauge key={course.id} course={course} index={i} />
            ))}
          </div>
        ) : (
          <div className="flex items-center justify-center" style={{ minHeight: 196 }}>
            {!isFetching && (
              <Empty
                description={
                  isError ? 'Could not load assessment analytics' : 'No assessment for this month'
                }
              />
            )}
          </div>
        )}
      </Spin>
    </div>
  );
}

export default AssessmentByCourse;
