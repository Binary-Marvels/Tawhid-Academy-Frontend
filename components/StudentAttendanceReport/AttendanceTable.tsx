/* eslint-disable react/no-unstable-nested-components */
/* eslint-disable react/require-default-props */

import React from 'react';
import { Table, Tag } from 'antd';
import { CheckCircleFilled } from '@ant-design/icons';
import { AttendanceRow, AttendanceStatus, ClassType } from './attendanceReport.interface';
import { attendanceStatusColors, classTypeColors } from './attendanceStatusColors';

const HEADER_CELL_STYLE: React.CSSProperties = {
  background: 'rgba(134, 134, 134, 0.1)',
  fontWeight: 600,
  fontSize: 14,
  color: '#000000',
};

const CELL_STYLE: React.CSSProperties = {
  fontSize: 14,
  color: '#000000',
  borderBottom: '0.5px solid #D5D5D5',
  whiteSpace: 'nowrap',
};

const TAG_PILL_WIDTH = 140;

/**
 * Safely converts API values into something
 * that React can render.
 *
 * Handles:
 * string
 * number
 * object { id, title }
 * object { id, name }
 * object { id, label }
 */
const getDisplayText = (value: unknown): string => {
  if (value === null || value === undefined) {
    return '-';
  }

  if (typeof value === 'string' || typeof value === 'number') {
    return String(value);
  }

  if (typeof value === 'object') {
    const objectValue = value as {
      id?: string | number;
      title?: string;
      name?: string;
      label?: string;
      value?: string;
    };

    return objectValue.title || objectValue.name || objectValue.label || objectValue.value || '-';
  }

  return '-';
};

function TagPill({
  label,
  color,
  borderColor,
  backgroundColor,
}: {
  label: string;
  color: string;
  borderColor: string;
  backgroundColor: string;
}) {
  const displayLabel = getDisplayText(label);

  return (
    <Tag
      style={{
        color,
        borderColor,
        backgroundColor,
        borderRadius: 5,
        padding: '5px 8px',
        fontWeight: 400,
        fontSize: 14,
        width: TAG_PILL_WIDTH,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        marginInlineEnd: 0,
      }}
    >
      {displayLabel.replaceAll('_', ' ')}
    </Tag>
  );
}

function ClassTypeTag({ classType }: { classType: ClassType | string }) {
  const displayClassType = getDisplayText(classType);

  const colors = classTypeColors[displayClassType as ClassType] || {
    color: '#000000',
    borderColor: '#D9D9D9',
    backgroundColor: '#FFFFFF',
  };

  return <TagPill label={displayClassType} {...colors} />;
}

function StatusTag({ status }: { status: AttendanceStatus | string }) {
  const displayStatus = getDisplayText(status);

  const colors = attendanceStatusColors[displayStatus as AttendanceStatus] || {
    color: '#000000',
    borderColor: '#D9D9D9',
    backgroundColor: '#FFFFFF',
  };

  return <TagPill label={displayStatus} {...colors} />;
}

function RemarkCell({ status, remark }: { status: AttendanceStatus | string; remark: unknown }) {
  const displayRemark = getDisplayText(remark);

  if (status === 'PRESENT') {
    return (
      <CheckCircleFilled
        style={{
          color: '#F1AB16',
          fontSize: 18,
        }}
      />
    );
  }

  return (
    <span
      style={{
        fontSize: 14,
        color: '#000000',
      }}
    >
      {displayRemark}
    </span>
  );
}

const columns: any = [
  {
    title: 'Date',
    dataIndex: 'date',
    width: 130,
    onHeaderCell: () => ({
      style: HEADER_CELL_STYLE,
    }),
    onCell: () => ({
      style: CELL_STYLE,
    }),
  },
  {
    title: 'Day',
    dataIndex: 'day',
    width: 100,
    align: 'center',
    onHeaderCell: () => ({
      style: HEADER_CELL_STYLE,
    }),
    onCell: () => ({
      style: CELL_STYLE,
    }),
  },
  {
    title: 'Time',
    dataIndex: 'time',
    width: 190,
    align: 'center',
    onHeaderCell: () => ({
      style: HEADER_CELL_STYLE,
    }),
    onCell: () => ({
      style: CELL_STYLE,
    }),
  },
  {
    title: 'Topic / Lesson',
    dataIndex: 'topic',
    width: 170,
    align: 'center',
    onHeaderCell: () => ({
      style: HEADER_CELL_STYLE,
    }),
    onCell: () => ({
      style: CELL_STYLE,
    }),

    render: (topic: unknown) => {
      const displayTopic = getDisplayText(topic);

      return (
        <div className="truncate" title={displayTopic}>
          {displayTopic}
        </div>
      );
    },
  },
  {
    title: 'Class Type',
    dataIndex: 'classType',
    width: 110,
    align: 'center',
    onHeaderCell: () => ({
      style: HEADER_CELL_STYLE,
    }),
    onCell: () => ({
      style: CELL_STYLE,
    }),

    render: (classType: unknown) => <ClassTypeTag classType={getDisplayText(classType)} />,
  },
  {
    title: 'Teacher Name',
    dataIndex: 'teacherName',
    width: 160,
    align: 'center',
    onHeaderCell: () => ({
      style: HEADER_CELL_STYLE,
    }),
    onCell: () => ({
      style: CELL_STYLE,
    }),

    render: (teacherName: unknown) => <span>{getDisplayText(teacherName)}</span>,
  },
  {
    title: 'Att. Status',
    dataIndex: 'status',
    width: 100,
    align: 'center',
    onHeaderCell: () => ({
      style: HEADER_CELL_STYLE,
    }),
    onCell: () => ({
      style: CELL_STYLE,
    }),

    render: (status: unknown) => <StatusTag status={getDisplayText(status)} />,
  },
  {
    title: 'Remarks',
    dataIndex: 'remark',
    width: 120,
    align: 'center',
    onHeaderCell: () => ({
      style: HEADER_CELL_STYLE,
    }),
    onCell: () => ({
      style: CELL_STYLE,
    }),

    render: (remark: unknown, row: AttendanceRow) => (
      <RemarkCell status={row.status} remark={remark} />
    ),
  },
];

interface AttendanceTableProps {
  data: AttendanceRow[];
  loading?: boolean;
  total: number;
  currentPage: number;
  onPageChange: (page: number, pageSize: number) => void;
}

export default function AttendanceTable({
  data,
  loading = false,
  total,
  currentPage,
  onPageChange,
}: AttendanceTableProps) {
  return (
    <div className="w-full rounded-2xl bg-white shadow-sm">
      <Table
        columns={columns}
        dataSource={data}
        loading={loading}
        rowKey="key"
        pagination={{
          current: currentPage,
          pageSize: 10,
          total,
          showSizeChanger: false,

          onChange: (page, pageSize) => {
            onPageChange(page, pageSize);
          },

          showTotal: (totalCount, range) => `Showing ${range[0]} to ${range[1]} of ${totalCount} entries`,
        }}
        scroll={{ x: 1080 }}
      />
    </div>
  );
}
