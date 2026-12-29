/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable react/require-default-props */
import React from 'react';
import {
  CalendarOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { useQuery } from 'react-query';
import { message } from 'antd';
import { getAttendanceStats } from '../../services/slot.utils';
import { AttendanceStatus, ClassType } from './attendanceReport.interface';

interface StatCardConfig {
  label: string;
  value: number;
  percent?: string;
  color: string;
  icon: React.ReactNode;
}

function StatCard({
 label, value, percent, color, icon,
}: StatCardConfig) {
  return (
    <div
      className="flex items-center justify-between p-[10px] bg-white rounded-[10px] w-full"
      style={{
        border: '1px solid rgba(134, 134, 134, 0.2)',
        boxShadow: '0px 0px 6px rgba(0, 0, 0, 0.1)',
      }}
    >
      <div className="flex flex-col items-start opacity-70 min-w-0">
        <span className="font-roboto font-medium text-[16px] leading-[16px] text-black mb-2 whitespace-nowrap">
          {label}
        </span>
        <div className="flex items-end gap-[10px]">
          <span className="font-roboto font-medium text-[30px] leading-[27px] text-black mobilelg:text-[24px]">
            {value}
          </span>
          {percent && (
            <span
              className="font-roboto font-medium text-[18px] leading-[16px] mobilelg:text-[14px] whitespace-nowrap"
              style={{ color }}
            >
              {percent}
            </span>
          )}
        </div>
      </div>
      <div
        className="flex items-center justify-center rounded-full flex-shrink-0"
        style={{ width: 55, height: 55, backgroundColor: `${color}1A` }}
      >
        <span style={{ color, fontSize: 24 }}>{icon}</span>
      </div>
    </div>
  );
}

interface AttendanceStatsCardsProps {
  studentId?: number | null;
  teacherId?: number | null;
  status?: AttendanceStatus;
  classType?: ClassType;
  startDate: any;
  endDate: any;
}

export default function AttendanceStatsCards({
  studentId,
  teacherId,
  status,
  classType,
  startDate,
  endDate,
}: AttendanceStatsCardsProps) {
  const { data }:any = useQuery(
    [
      'student-attendance-report-stats',
      studentId,
      teacherId,
      status,
      classType,
      startDate,
      endDate,
    ],
    () => getAttendanceStats({
        startDate,
        endDate,
        ...(teacherId ? { teacherId } : {}),
        ...(studentId ? { studentId } : {}),
        ...(status ? { status } : {}),
        ...(classType ? { classType } : {}),
      }),
    {
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
    },
  );

  const percentOf = (count: number) => (data?.summary?.totalClasses > 0 ? `${((count / data?.summary?.totalClasses) * 100).toFixed(2)}%` : '0%');

  const cards: StatCardConfig[] = [
    {
      label: 'Total Classes',
      value: data?.summary?.totalClasses ?? 0,
      color: '#158972',
      icon: <CalendarOutlined />,
    },
    {
      label: 'Attended Classes',
      value: data?.summary?.attendedClasses ?? 0,
      percent: percentOf(data?.summary?.attendedClasses) ?? 0,
      color: '#01CE34',
      icon: <CheckCircleOutlined />,
    },
    {
      label: 'Absent Classes',
      value: data?.summary?.absentClasses ?? 0,
      percent: percentOf(data?.summary?.absentClasses) ?? 0,
      color: '#F50000',
      icon: <CloseCircleOutlined />,
    },
    {
      label: 'Late Classes',
      value: data?.summary?.lateClasses ?? 0,
      percent: percentOf(data?.summary?.lateClasses) ?? 0,
      color: '#F79029',
      icon: <ClockCircleOutlined />,
    },
  ];

  return (
    <div className="grid grid-cols-4 gap-[10px] w-full desktop:grid-cols-2 mobile:grid-cols-1">
      {cards.map((card) => (
        <StatCard key={card.label} {...card} />
      ))}
    </div>
  );
}
