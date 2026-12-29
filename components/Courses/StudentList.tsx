/* eslint-disable @next/next/no-img-element */
/* eslint-disable react/require-default-props */
import React, { useEffect, useState } from 'react';
import {
  Table, Input, message,
  Progress,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { SearchOutlined } from '@ant-design/icons';
import { useQuery } from 'react-query';
import { useRouter } from 'next/router';
import dayjs from 'dayjs';
import { getEnrollements } from '../../services/viewProfile';
import useDebounce from '../../utils/debounce';

interface StudentRow {
  id: number;
  serial: number;
  name: string;
  avatarUrl: string | null;
  creationDate: string;
  teacher: string;
  progress: number;
  isSkipped: boolean;
}

const AVATAR_COLORS = [
  { bg: '#DBEAFE', text: '#2563EB' },
  { bg: '#D1FAE5', text: '#059669' },
  { bg: '#EDE9FE', text: '#7C3AED' },
  { bg: '#FEF3C7', text: '#D97706' },
  { bg: '#FCE7F3', text: '#DB2777' },
  { bg: '#FFEDD5', text: '#EA580C' },
];

const getAvatarColor = (name: string) => {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % 1000000;
  }
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
};

const getInitials = (name: string) => {
  const parts = name.trim().split(' ').filter(Boolean);
  if (parts.length >= 2) return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  return (parts[0]?.slice(0, 2) || '--').toUpperCase();
};

const columns: ColumnsType<StudentRow> = [
  {
    title: '#',
    dataIndex: 'serial',
    key: 'serial',
    width: 50,
    render: (serial: number) => (
      <span style={{ color: '#6B7280' }}>{serial}</span>
    ),
  },
  {
    title: 'Student Name',
    dataIndex: 'name',
    key: 'name',
    render: (text: string, record: StudentRow) => {
      const color = getAvatarColor(text);
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              overflow: 'hidden',
              backgroundColor: color.bg,
              color: color.text,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 12,
              fontWeight: 600,
              flexShrink: 0,
            }}
          >
            {record.avatarUrl ? (
              <img
                src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${record.avatarUrl}`}
                alt={text}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            ) : (
              getInitials(text)
            )}
          </div>
          <span style={{ fontWeight: 500, color: '#1F2937' }}>{text}</span>
        </div>
      );
    },
  },
  {
    title: 'Teacher',
    dataIndex: 'teacher',
    key: 'teacher',
    render: (text: string) => (
      <span style={{ color: '#374151' }}>{text}</span>
    ),
  },
  {
    title: 'Progress',
    dataIndex: 'progress',
    key: 'progress',
    width: 190,
    render: (progress: number) => (
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span style={{ minWidth: 36, fontSize: 13, color: '#374151' }}>
          {progress}
          %
        </span>
        <Progress
          percent={progress}
          showInfo={false}
          strokeColor="#2563EB"
          trailColor="#E5E7EB"
          size={{ height: 5 }}
          style={{ width: 110, margin: 0 }}
        />
      </div>
    ),
  },
  {
    title: 'Status',
    dataIndex: 'isSkipped',
    key: 'isSkipped',
    render: (isSkipped: boolean) => (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: 6,
          backgroundColor: isSkipped ? '#FEE2E2' : '#D1FAE5',
          color: isSkipped ? '#DC2626' : '#059669',
          fontSize: 12,
          fontWeight: 500,
          padding: '4px 12px',
          borderRadius: 20,
        }}
      >
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: '50%',
            backgroundColor: isSkipped ? '#DC2626' : '#059669',
          }}
        />
        {isSkipped ? 'Skipped' : 'Active'}
      </span>
    ),
  },
  {
    title: 'Enrollment Date',
    dataIndex: 'creationDate',
    key: 'creationDate',
    render: (text: string) => (
      <span style={{ color: '#374151' }}>{text}</span>
    ),
  },

];

function StudentList() {
  const router = useRouter();
  const { id: courseId }: any = router.query;

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [search, setSearch] = useState<string>('');
  const debouncedSearch = useDebounce(search, 300);

  // Back to page 1 when the search or course changes
  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, courseId]);

  const { data, isLoading } = useQuery(
    ['course-enrollments', courseId, currentPage, pageSize, debouncedSearch],
    () => getEnrollements({
      courseId,
      skip: String((currentPage - 1) * pageSize),
      take: String(pageSize),
      search: debouncedSearch,
    }),
    {
      enabled: !!courseId,
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      onError: (err: any) => {
        message.error(err?.response?.data?.message || 'Failed to fetch students');
      },
    },
  );

  const totalCount = data?.count ?? 0;

  const students: StudentRow[] = (data?.data ?? []).map((item: any, index: number) => {
    const student = item?.Student;
    const name = `${student?.firstName || ''} ${student?.lastName || ''}`.trim() || '--';
    return {
      id: item?.id,
      serial: (currentPage - 1) * pageSize + index + 1,
      name,
      avatarUrl: student?.User?.File?.url || null,
      creationDate: item?.createdAt ? dayjs(item?.createdAt).format('DD/MM/YYYY') : '--',
      teacher: `${item?.Teacher?.firstName || ""} ${item?.Teacher?.lastName || ""}`,
      progress: Math.round(Number(item?.progress?.progress || 0)),
      isSkipped: item?.isSkipped ?? false,
    };
  });

  if (!isLoading && totalCount === 0 && !debouncedSearch) {
    return null;
  }

  return (
    <div className="w-full">
      <div style={{ marginBottom: 12, maxWidth: 280 }}>
        <Input
          placeholder="Search students..."
          prefix={<SearchOutlined style={{ color: '#9CA3AF' }} />}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          allowClear
          style={{ borderRadius: 8 }}
        />
      </div>
      <div
        className="students-table"
        style={{
          background: '#fff',
          border: '1px solid #E5E7EB',
          borderRadius: 12,
          overflow: 'hidden',
        }}
      >
        <Table<StudentRow>
          columns={columns}
          dataSource={students}
          rowKey="id"
          loading={isLoading}
          pagination={{
            current: currentPage,
            pageSize,
            total: totalCount,
            showSizeChanger: true,
            pageSizeOptions: ['10', '20', '40'],
            locale: { items_per_page: 'per page' },
            showTotal: (total: number, range: [number, number]) => (
              `Showing ${range[0]} to ${range[1]} of ${total} students`
            ),
            onChange: (page: number, size: number) => {
              setCurrentPage(page);
              setPageSize(size);
            },
          }}
          scroll={{ x: 500 }}
        />
      </div>
      <style
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{
          __html: `
          .students-table .ant-table-pagination.ant-pagination {
            display: flex;
            align-items: center;
            margin: 0;
            padding: 12px 16px;
            border-top: 1px solid #e5e7eb;
          }
          .students-table .ant-pagination-total-text {
            margin-right: auto;
            color: #6b7280;
            font-size: 13px;
          }
          .students-table .ant-pagination-options {
            margin-left: auto;
          }
          .students-table .ant-pagination-item,
          .students-table .ant-pagination-prev .ant-pagination-item-link,
          .students-table .ant-pagination-next .ant-pagination-item-link {
            border: 1px solid #e5e7eb;
            border-radius: 6px;
            background: #fff;
          }
          .students-table .ant-pagination-item a {
            color: #374151;
          }
          .students-table .ant-pagination-item-active {
            background: #2563eb;
            border-color: #2563eb;
          }
          .students-table .ant-pagination-item-active a,
          .students-table .ant-pagination-item-active:hover a {
            color: #fff;
          }
          .students-table .ant-pagination-options .ant-select-selector {
            border-radius: 6px;
            border-color: #e5e7eb;
          }
        `,
        }}
      />
    </div>
  );
}

export default StudentList;
