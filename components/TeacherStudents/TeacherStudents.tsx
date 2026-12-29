/* eslint-disable @next/next/no-img-element */
import React, { useEffect, useState } from 'react';
import {
  Tabs, Table, message, Spin, Select, Progress,
} from 'antd';
import type { TabsProps } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useRouter } from 'next/router';
import { useQuery } from 'react-query';
import dayjs from 'dayjs';
import {
  getStudentsByTeacherAndCourseDetail,
  getStudentsByTeacherCourse,
} from '../../services/students';
import { getTeacher } from '../../services/calender';
import { getUserMe } from '../../services/viewProfile';

interface Student {
  id: number;
  serial: number;
  name: string;
  avatarUrl: string | null;
  course: string;
  creationDate: string;
  progress: number;
  status: string;
}

// Pastel avatar colors like the design (bg, text)
const AVATAR_COLORS = [
  { bg: '#DBEAFE', text: '#2563EB' }, // blue
  { bg: '#D1FAE5', text: '#059669' }, // green
  { bg: '#EDE9FE', text: '#7C3AED' }, // purple
  { bg: '#FEF3C7', text: '#D97706' }, // amber
  { bg: '#FCE7F3', text: '#DB2777' }, // pink
  { bg: '#FFEDD5', text: '#EA580C' }, // orange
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

const columns: ColumnsType<Student> = [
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
    render: (text: string, record: Student) => {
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
    title: 'Course',
    dataIndex: 'course',
    key: 'course',
    render: (text: string) => (
      <span style={{ color: '#374151' }}>{text}</span>
    ),
  },
  {
    title: 'Enrolled Date',
    dataIndex: 'creationDate',
    key: 'creationDate',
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
    dataIndex: 'status',
    key: 'status',
    render: (status: string) => {
      const isCompleted = status === 'Completed';
      return (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 6,
            backgroundColor: isCompleted ? '#D1FAE5' : '#DBEAFE',
            color: isCompleted ? '#059669' : '#2563EB',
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
              backgroundColor: isCompleted ? '#059669' : '#2563EB',
            }}
          />
          {status}
        </span>
      );
    },
  },
];

function TeacherStudents() {
  const router = useRouter();
  const { userId, courseId, tab } = router.query;
  const activeTab = (tab as string) || 'inProgress';

  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);

  // Reset to page 1 whenever the data context changes
  useEffect(() => {
    setCurrentPage(1);
  }, [userId, courseId, activeTab]);

  const { data: getMe } = useQuery(['getUser'], () => getUserMe());

  // --- Teacher dropdown data ---
  const { data: teachersData, isLoading: isLoadingTeachers } = useQuery(
    ['get-all-teachers-list'],
    () => getTeacher({
      skip: 0,
      take: 100,
      search: '',
      isIgnoreArchiveUser: true,
    }),
    {
      enabled: !!getMe && getMe?.role !== 'TEACHER',
      refetchOnWindowFocus: false,
    },
  );

  const teacherOptions = teachersData?.teachers?.map((item: any) => ({
    label:
      item?.Teacher?.firstName && item?.Teacher?.lastName
        ? `${item?.Teacher?.firstName} ${item?.Teacher?.lastName}`
        : item?.username,
    value: item?.id,
  })) || [];

  // --- Course dropdown data (courses of the selected teacher) ---
  const { data: coursesData, isLoading: isLoadingCourses } = useQuery(
    ['get-teacher-courses', userId],
    () => getStudentsByTeacherCourse({ userId: Number(userId) }),
    {
      enabled: router.isReady && !!userId,
      refetchOnWindowFocus: false,
    },
  );

  // ids as text: a mushaf's id is "mushaf-<id>"
  const courseOptions = coursesData?.teacherCourses?.map((course: any) => ({
    label: course?.title,
    value: String(course?.id),
  })) || [];

  // If the current courseId doesn't belong to the selected teacher,
  // auto-select that teacher's first course (or clear it if none)
  useEffect(() => {
    if (!coursesData) return;

    const courseIds = coursesData?.teacherCourses?.map((c: any) => String(c?.id)) || [];

    if (courseIds.length === 0) {
      if (courseId) {
        router.replace(
          {
            pathname: '/teacher-students',
            query: { userId, tab: activeTab },
          },
          undefined,
          { shallow: true },
        );
      }
      return;
    }

    if (!courseIds.includes(String(courseId))) {
      router.replace(
        {
          pathname: '/teacher-students',
          query: { userId, courseId: courseIds[0], tab: activeTab },
        },
        undefined,
        { shallow: true },
      );
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [coursesData]);

  const handleTeacherChange = (value: number) => {
    router.replace(
      {
        pathname: '/teacher-students',
        query: { userId: value, courseId, tab: activeTab },
      },
      undefined,
      { shallow: true },
    );
  };

  const handleCourseChange = (value: string) => {
    router.replace(
      {
        pathname: '/teacher-students',
        query: { userId, courseId: value, tab: activeTab },
      },
      undefined,
      { shallow: true },
    );
  };

  // --- Students queries (both tabs, server-side pagination) ---
  const queryEnabled = router.isReady && !!userId && !!courseId;

  const {
    data: completedData,
    isLoading: isLoadingCompleted,
    isFetching: isFetchingCompleted,
  } = useQuery(
    ['get-students-by-teacher-and-course', userId, courseId, 'completed', currentPage, pageSize],
    () => getStudentsByTeacherAndCourseDetail({
      userId: userId as string,
      courseId: courseId as string,
      status: 'completed',
      skip: (currentPage - 1) * pageSize,
      take: pageSize,
    }),
    {
      enabled: queryEnabled,
      keepPreviousData: true,
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
    },
  );

  const {
    data: inProgressData,
    isLoading: isLoadingInProgress,
    isFetching: isFetchingInProgress,
  } = useQuery(
    ['get-students-by-teacher-and-course', userId, courseId, 'inprogress', currentPage, pageSize],
    () => getStudentsByTeacherAndCourseDetail({
      userId: userId as string,
      courseId: courseId as string,
      status: 'inprogress',
      skip: (currentPage - 1) * pageSize,
      take: pageSize,
    }),
    {
      enabled: queryEnabled,
      keepPreviousData: true,
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
    },
  );

  const isLoading = isLoadingCompleted || isLoadingInProgress;

  const mapEnrollments = (enrollments: any[]): Student[] => (
    enrollments?.map((item: any, index: number) => ({
      id: item?.id,
      serial: (currentPage - 1) * pageSize + index + 1,
      name: `${item?.Student?.firstName || ''} ${item?.Student?.lastName || ''}`.trim() || '--',
      avatarUrl: item?.Student?.User?.File?.url || null,
      course: item?.Course?.title || item?.Mushaf?.title || (item?.Mushaf ? 'Mushaf' : '--'),
      creationDate: item?.createdAt ? dayjs(item.createdAt).format('DD/MM/YYYY') : '--',
      progress: Math.round(Number(item?.progress?.progress || 0)),
      status: item?.isCompleted ? 'Completed' : 'In Progress',
    })) || []
  );

  const completedStudents = mapEnrollments(completedData?.enrollments);
  const inProgressStudents = mapEnrollments(inProgressData?.enrollments);

  const renderTable = (dataSource: Student[], total: number, loading: boolean) => (
    <div
      className="students-table"
      style={{
        background: '#fff',
        border: '1px solid #E5E7EB',
        borderRadius: 12,
        overflow: 'hidden',
      }}
    >
      <Table<Student>
        columns={columns}
        dataSource={dataSource}
        rowKey="id"
        loading={loading}
        pagination={{
          current: currentPage,
          pageSize,
          total,
          showSizeChanger: true,
          pageSizeOptions: ['10', '20', '40'],
          locale: { items_per_page: 'per page' },
          showTotal: (t: number, range: [number, number]) => (
            `Showing ${range[0]} to ${range[1]} of ${t} students`
          ),
          onChange: (page: number, size: number) => {
            setCurrentPage(page);
            setPageSize(size);
          },
        }}
        scroll={{ x: 700 }}
      />
    </div>
  );

  const items: TabsProps['items'] = [
    {
      key: 'inProgress',
      label: `In Progress (${inProgressData?.count || 0})`,
      children: renderTable(inProgressStudents, inProgressData?.count || 0, isFetchingInProgress),
    },
    {
      key: 'completed',
      label: `Completed Course (${completedData?.count || 0})`,
      children: renderTable(completedStudents, completedData?.count || 0, isFetchingCompleted),
    },
  ];

  return (
    <Spin spinning={isLoading}>
      <div
        style={{
          width: '100%',
          padding: '24px',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 8,
          }}
        >
          <div>
            <h1
              style={{
                fontSize: 24,
                fontWeight: 700,
                margin: 0,
                color: '#111827',
              }}
            >
              Students
            </h1>
            <p
              style={{
                margin: '4px 0 0',
                fontSize: 14,
                color: '#6B7280',
              }}
            >
              View and manage student progress
            </p>
          </div>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {getMe?.role !== 'TEACHER' && (
              <Select
                placeholder="Select teacher"
                style={{ width: 200 }}
                size="large"
                showSearch
                optionFilterProp="label"
                loading={isLoadingTeachers}
                value={userId ? Number(userId) : undefined}
                onChange={handleTeacherChange}
                options={teacherOptions}
              />
            )}
            <Select
              placeholder="Select course"
              style={{ width: 200 }}
              size="large"
              showSearch
              optionFilterProp="label"
              loading={isLoadingCourses}
              value={
                courseOptions.some((opt: any) => opt.value === String(courseId))
                  ? String(courseId)
                  : undefined
              }
              onChange={handleCourseChange}
              options={courseOptions}
              notFoundContent={isLoadingCourses ? 'Loading...' : 'No courses for this teacher'}
            />
          </div>
        </div>
        <Tabs
          activeKey={activeTab}
          onChange={(key) => {
            router.replace(
              {
                pathname: '/teacher-students',
                query: { userId, courseId, tab: key },
              },
              undefined,
              { shallow: true },
            );
          }}
          items={items}
        />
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
    </Spin>
  );
}

export default TeacherStudents;
