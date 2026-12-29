/* eslint-disable no-nested-ternary */
/* eslint-disable max-len */
import React, { useEffect, useState } from 'react';
import {
 Table, Button, message, Spin, Image, Empty, Tooltip, Progress, Popover, Tag,
} from 'antd';
import { CheckOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { useQuery } from 'react-query';
import dayjs from 'dayjs';
import { useRouter } from 'next/router';
import { getStudentCourseDetail, getStudentCourses } from '../../services/student.service';
import { getLoginUser } from '../../utils/loginUser';
import useStudentStore from '../../store/studentStore';

type RowType = 'course' | 'unit' | 'lesson' | 'quiz' | 'unitCompleted';

export type Item = {
  courseId: number;
  key?: number | string;
  title: string;
  rowType?: RowType;
  progress?: number;
  startDate?: string;
  endDate?: string;
  color?: string;
  icon?: string;
  isCompleted?: boolean;
  isDemo?: boolean;
  // Unit
  totalLessons?: number;
  completedLessons?: number;
  // Lesson
  slidesCompleted?: number;
  totalSlides?: number;
  lessonCompleted?: boolean;
  lessonId?: number;
  lessonAttemptId?: number;
  // Quiz
  totalMarks?: number;
  obtainedMarks?: number;
  // Tree
  children?: Item[];
  units?: any[];
  level?: number;
  status?: 'completed' | 'current' | 'locked';
  isInProgress?: boolean;
  quizId?: number;
  attemptQuizId?: number;
  reason?: string;
  Teacher?: {
    firstName?: string;
    lastName?: string;
  }[];
  isSkipped?: boolean;
  isRetake?: boolean;
  // lesson taught by a teacher the student had before moving to the current one
  isPreviousTeacher?: boolean;
};

type RowColorStyle = { background: string; border: string };

const ROW_COLORS = ['green', 'orange', 'blue'] as const;

const ROW_STYLE: Record<string, RowColorStyle> = {
  green: { background: 'rgba(52, 199, 89, 0.15)', border: '1px solid #34C759' },
  orange: { background: 'rgba(255, 141, 40, 0.15)', border: '1px solid #FF8D28' },
  blue: { background: 'rgba(2, 150, 229, 0.15)', border: '1px solid #0296E5' },
  solidGreen: { background: '#34C759', border: '1px solid #34C759' },
};

type StatusKey = 'completed' | 'inProgress' | 'notStarted';

const STATUS_BADGE_STYLE: Record<StatusKey, { background: string; border: string; color: string }> = {
    completed: {
      background: 'rgba(52, 199, 89, 0.1)',
      border: '0.5px solid #34C759',
      color: '#34C759',
    },
    inProgress: {
      background: 'rgba(255, 141, 40, 0.1)',
      border: '0.5px solid #FF8D28',
      color: '#FF8D28',
    },
    notStarted: {
      background: 'rgba(134, 134, 134, 0.1)',
      border: '0.5px solid #868686',
      color: '#868686',
    },
  };

// Grey when not started, orange while in progress, green once fully done.
const getProgressBarColor = (pct: number) => {
  if (pct >= 100) return '#34C759';
  if (pct > 0) return '#FF8D28';
  return '#868686';
};

function StatusBadge({ status, label }: { status: StatusKey; label: string }) {
  const s = STATUS_BADGE_STYLE[status];
  return (
    <span
      className="inline-flex items-center justify-center font-roboto text-sm whitespace-nowrap"
      style={{
        background: s.background,
        border: s.border,
        color: s.color,
        borderRadius: 5,
        padding: '5px 10px',
        minWidth: 113,
        height: 25,
        boxSizing: 'border-box',
      }}
    >
      {label}
    </span>
  );
}

function ViewLessonButton({ label, filled }: { label?: string; filled?: boolean }) {
  return (
    <span
      className="inline-flex items-center justify-center gap-[5px] font-roboto text-sm cursor-pointer"
      style={{
        width: 113,
        height: 25,
        border: '0.5px solid #34C759',
        borderRadius: 5,
        color: '#34C759',
      }}
    >
      <Image
        preview={false}
        src={filled ? '/assets/icons/filled-play.svg' : '/assets/icons/unfilled-play.svg'}
        width={10}
        height={11}
        alt=""
      />
      {label}
    </span>
  );
}

ViewLessonButton.defaultProps = { label: 'View Lesson', filled: false };

function LessonStatusIcon({
  status,
  pct,
}: {
  status?: 'completed' | 'current' | 'locked';
  pct: number;
}) {
  if (status === 'completed') {
    return (
      <div
        className="flex items-center justify-center shrink-0"
        style={{
          width: 22,
          height: 22,
          borderRadius: '50%',
          background: '#029385',
        }}
      >
        <CheckOutlined style={{ fontSize: 11, color: '#FFFFFF' }} />
      </div>
    );
  }
  if (status === 'current') {
    return (
      <Progress
        type="circle"
        size={22}
        percent={Math.max(0, Math.min(100, pct))}
        strokeColor="#F79029"
        trailColor="#E5E5EA"
        strokeWidth={10}
        showInfo={false}
      />
    );
  }
  return (
    <Progress
      type="circle"
      size={22}
      percent={0}
      trailColor="#868686"
      strokeWidth={10}
      showInfo={false}
    />
  );
}

LessonStatusIcon.defaultProps = { status: 'locked' };

function mapUnitsToChildren(units: any[]): Item[] {
  if (!units?.length) {
    return [
      {
        courseId: -1,
        key: 'no-units',
        title: 'No units available',
        rowType: 'unit',
      },
    ];
  }

  return units?.map((unit) => {
    const totalLessons = unit?.lessons?.length ?? 0;
    const completedLessons = unit?.lessons?.filter((l: any) => l?.completed)?.length ?? 0;

    const lessonAndQuizChildren: Item[] = [];

    (unit?.lessons ?? [])?.forEach((lesson: any) => {
      const attempts = lesson?.attempts ?? [];
      const isRetake = attempts.length > 1;

      attempts.forEach((attempt: any) => {
        // Derive status for this attempt row
        let attemptStatus: 'completed' | 'current' | 'locked' | undefined;
        if (isRetake) {
          attemptStatus = 'completed'; // we'll handle "Re-take" label in status column via isRetake flag
        } else if (attempt?.isCompleted) {
          attemptStatus = 'completed';
        } else {
          attemptStatus = 'current'; // in progress
        }

        lessonAndQuizChildren.push({
          courseId: unit?.unitId,
          key: `unit-${unit?.unitId}-lesson-${lesson?.id}-attempt-${attempt?.lessonAttemptId}`,
          title: `${lesson?.title}${isRetake ? ` (Attempt ${attempt?.attemptNumber})` : ''}`,
          rowType: 'lesson',
          lessonId: lesson?.id,
          lessonAttemptId: attempt?.lessonAttemptId,
          slidesCompleted: attempt?.completedSlides,
          totalSlides: attempt?.totalSlides,
          lessonCompleted: attempt?.isCompleted,
          status: attemptStatus,
          startDate: attempt?.startDate,
          endDate: attempt?.endDate,
          // carry isRetake flag so status column can show "Re-take"
          isInProgress: !attempt?.isCompleted && !isRetake,
          isCompleted: attempt?.isCompleted,
          isSkipped: attempt?.isSkipped,
          isRetake: attempt?.isRetake,
          Teacher: attempt?.Teacher ?? null,
          isPreviousTeacher: attempt?.isPreviousTeacher === true,
          reason: attempt?.reason ?? undefined,
          // custom field — store retake flag
          ...(isRetake ? { _isRetake: true } : {}),
        } as Item & { _isRetake?: boolean });

        // quizAttempts → quiz rows as siblings after this attempt
        (attempt?.quizAttempts ?? [])?.forEach((quiz: any) => {
          lessonAndQuizChildren.push({
            courseId: unit?.unitId,
            key: `unit-${unit?.unitId}-lesson-${lesson?.id}-attempt-${attempt?.lessonAttemptId}-quiz-${quiz?.quizAttemptId}`,
            title: `${quiz?.quizTitle}${isRetake ? ` (Attempt ${attempt?.attemptNumber})` : ''}`,
            rowType: 'quiz',
            quizId: quiz?.quizId,
            attemptQuizId: quiz?.quizAttemptId,
            totalMarks: quiz?.totalMarks,
            obtainedMarks: quiz?.obtainedMarks,
            startDate: quiz?.attemptedAt,
            endDate: undefined,
            isSkipped: quiz?.isSkipped,
            isRetake: quiz?.isRetake,
          });
        });
      });
    });

    return {
      courseId: unit?.unitId,
      key: `unit-${unit?.unitId}`,
      title: unit?.unitTitle,
      rowType: 'unit',
      progress:
        unit?.progress ?? (totalLessons ? Math.round((completedLessons / totalLessons) * 100) : 0),
      totalLessons,
      completedLessons,
      startDate: unit?.startDate,
      endDate: unit?.endDate,
      isCompleted: unit?.isCompleted,
      isInProgress: unit?.isInProgress,
      isSkipped: unit?.isSkipped,
      children: (() => {
        const kids = lessonAndQuizChildren.length > 0 ? lessonAndQuizChildren : [];
        if (unit?.isCompleted && totalLessons > 0) {
          kids.push({
            courseId: unit?.unitId,
            key: `unit-completed-${unit?.unitId}`,
            title: `${unit?.unitTitle} Completed`,
            rowType: 'unitCompleted',
          });
        }
        return kids?.length > 0 ? kids : undefined;
      })(),
    };
  });
}

interface HeaderCellProps {
  style?: React.CSSProperties;
  [key: string]: unknown;
}

function HeaderCell({ style, ...rest }: HeaderCellProps) {
  return (
    <th
      {...rest}
      style={{
        ...(style ?? {}),
        background: '#F5F6F8',
        borderTop: '1px solid #D9D9D9',
        borderBottom: '1px solid #D9D9D9',
        borderLeft: 'none',
        borderRight: 'none',
        padding: '9px 11px',
        fontFamily: 'Roboto, sans-serif',
        fontWeight: 400,
        fontSize: 14,
        color: '#000000',
      }}
    />
  );
}

HeaderCell.defaultProps = { style: {} };

interface NestedCourseTableProps {
  items: Item[];
  columns: ColumnsType<Item>;
  expandedRowKeys: React.Key[];
  onRow: (record: Item) => any;
}

function NestedCourseTable({
 items, columns, expandedRowKeys, onRow,
}: NestedCourseTableProps) {
  return (
    <Table
      columns={columns}
      dataSource={items}
      pagination={false}
      expandable={{
        expandedRowKeys,
        expandIcon: () => null,
        childrenColumnName: '__noChildren',
      }}
      onRow={onRow}
      rowKey="key"
      className="courses-table nested-course-table"
      style={{ width: '100%', minWidth: 900 }}
      components={{ header: { cell: HeaderCell } }}
    />
  );
}

interface NestedUnitTableProps {
  items: Item[];
  courseColumns: ColumnsType<Item>;
  fullColumns: ColumnsType<Item>;
  expandedRowKeys: React.Key[];
  onRow: (record: Item) => any;
}
function NestedUnitTable({
  items,
  courseColumns,
  fullColumns,
  expandedRowKeys,
  onRow,
}: NestedUnitTableProps) {
  return (
    <Table
      columns={courseColumns}
      dataSource={items}
      pagination={false}
      showHeader={false}
      expandable={{
        expandedRowKeys,
        expandIcon: () => null,
        rowExpandable: (record) => (record?.children?.length ?? 0) > 0,
        childrenColumnName: '__noChildren',
        // eslint-disable-next-line react/no-unstable-nested-components
        expandedRowRender: (record) => {
          const children = record?.children ?? [];
          if (!children.length) return null;
          const completedItem = children.find((c) => c.rowType === 'unitCompleted');
          const lessonItems = children.filter((c) => c.rowType !== 'unitCompleted');
          const hasLessons = lessonItems.length > 0;
          return (
            <div style={{ marginTop: -4 }}>
              {hasLessons && (
                <div
                  style={{
                    border: '1px solid #0296E5',
                    borderTop: 'none',
                    borderRadius: '0 0 5px 5px',
                    overflow: 'hidden',
                    padding: '0 10px',
                  }}
                >
                  <NestedCourseTable
                    items={lessonItems}
                    columns={fullColumns}
                    expandedRowKeys={expandedRowKeys}
                    onRow={onRow}
                  />
                </div>
              )}
              {completedItem && (
                <div
                  className="flex justify-center items-center gap-2 w-full"
                  style={
                    hasLessons
                      ? {
                          height: 45,
                          background: '#34C759',
                          border: '1px solid #01ce34',
                          borderRadius: 5,
                          marginTop: 8,
                        }
                      : {
                          height: 45,
                          background: '#34C759',
                          border: '1px solid #01ce34',
                          borderTop: 'none',
                          borderRadius: '0 0 5px 5px',
                        }
                  }
                >
                  <Image
                    preview={false}
                    src="/assets/icons/unitComplete.svg"
                    width={16}
                    height={16}
                    alt=""
                  />
                  <span className="font-roboto text-sm font-medium text-black">
                    {completedItem.title}
                  </span>
                </div>
              )}
            </div>
          );
        },
      }}
      onRow={onRow}
      rowKey="key"
      className="courses-table nested-unit-table"
      style={{ width: '100%', minWidth: 900 }}
    />
  );
}

function ColTitle({ label }: { label: string }) {
  return <span className="font-roboto font-normal text-sm text-black">{label}</span>;
}
const createTabStyle = (color: string) => ({
  border: `1px solid ${color}`,
  background: `${color}26`,
  color,
  badgeBorder: `1px solid ${color}`,
  badgeBg: `${color}26`,
  badgeColor: color,
});

const TAB_ACTIVE_STYLES = {
  all: createTabStyle('#029385'),
  inProgress: createTabStyle('#0755ba'),
  completed: createTabStyle('#34c759'),
};

const TAB_LIST = [
  { label: 'All Courses', value: 'all' as const },
  { label: 'In Progress', value: 'inProgress' as const },
  { label: 'Completed', value: 'completed' as const },
];

// Map tab values to API filter strings
const TAB_FILTER_MAP = {
  all: '',
  inProgress: 'in-progress',
  completed: 'completed',
} as const;

export default function CoursesTable() {
  const router = useRouter();
  const { loginUserRole, loginUserData } = getLoginUser();
  const selectedStudentId = useStudentStore((state: any) => state.selectedStudentId);
  const setStudentProgressRefetch = useStudentStore(
    (state: any) => state.setStudentProgressRefetch,
  );
  const [activeTab, setActiveTab] = useState<'all' | 'inProgress' | 'completed'>('all');
  const [expandedRowKeys, setExpandedRowKeys] = useState<React.Key[]>([]);
  const [loadingRowKeys, setLoadingRowKeys] = useState<React.Key[]>([]);
  const [courses, setCourses] = useState<Item[]>([]);
  const userId = loginUserRole === 'STUDENT' ? loginUserData?.id : selectedStudentId;

  // ── Student courses ───────────────────────────────────
  const { data, isLoading, refetch } = useQuery(
    ['student-courses', userId, activeTab],
    () => getStudentCourses({
        userId,
        filter: TAB_FILTER_MAP[activeTab],
      }),
    {
      enabled: !!userId,
      keepPreviousData: false,
      staleTime: 0,
      refetchOnWindowFocus: false,
      onSuccess: (res: any) => {
        const flat: Item[] = res?.data?.map((item: any, index: number) => ({
            ...item,
            key: item?.courseId ?? item?.demoCourseId ?? index,
            rowType: 'course' as RowType,
            color: ROW_COLORS[index % ROW_COLORS.length],
          })) ?? [];
        setCourses(flat);
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
        setCourses([]);
      },
    },
  );

  useEffect(() => {
    setStudentProgressRefetch(refetch);
    return () => setStudentProgressRefetch(null); // cleanup on unmount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [refetch]);

  // ── Expand handler ────────────────────────────────────
  const handleExpand = async (courseId: number, key: React.Key, rowType?: RowType) => {
    const targetCourse = courses.find((c) => c.courseId === courseId);
    if (targetCourse?.isSkipped) return;

    // ✅ Handle unit expand/collapse locally (no API call)
    if (rowType === 'unit') {
      setExpandedRowKeys((prev) => (prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]));
      return;
    }

    if (rowType && rowType !== 'course') return;

    const isExpanded = expandedRowKeys.includes(key);

    if (isExpanded) {
      const course = courses.find((c) => c.courseId === courseId);
      const unitKeys = course?.children?.map((u) => u.key as React.Key) ?? [];
      setExpandedRowKeys((prev) => prev.filter((k) => k !== key && !unitKeys.includes(k)));
      return;
    }

    const existing = courses.find((c) => c.courseId === courseId);
    if (existing?.children) {
      const firstInProgressUnit = existing.children.find(
        (u) => u.rowType === 'unit' && !u.isCompleted,
      );
      const autoExpandKey = firstInProgressUnit?.key;

      setExpandedRowKeys((prev) => [
        ...new Set([...prev, key, ...(autoExpandKey ? [autoExpandKey] : [])]),
      ]);
      return;
    }

    setLoadingRowKeys((prev) => [...prev, key]);
    try {
      const detail = await getStudentCourseDetail({
        courseId,
        studentId: userId,
      });
      const children = mapUnitsToChildren(detail?.units ?? []);
      setCourses((prev) => prev.map((c) => (c.courseId === courseId ? { ...c, children } : c)));

      const firstInProgressUnit = children.find((u) => u.rowType === 'unit' && !u.isCompleted);
      const autoExpandKey = firstInProgressUnit?.key;

      setExpandedRowKeys((prev) => [
        ...new Set([...prev, key, ...(autoExpandKey ? [autoExpandKey] : [])]),
      ]);
    } catch (err: any) {
      message.error(err?.response?.data?.message);
    } finally {
      setLoadingRowKeys((prev) => prev.filter((k) => k !== key));
    }
  };

  // ─────────────────────── Columns ───────────────────────
  const columns: ColumnsType<Item> = [
    {
      title: <ColTitle label="Courses / Lessons" />,
      dataIndex: 'title',
      key: 'title',
      render: (_, record) => {
        const isExpanded = expandedRowKeys.includes(record?.key!);
        const isRowLoading = loadingRowKeys.includes(record?.key!);
        const isCourse = !record.rowType || record.rowType === 'course';
        const isUnit = record.rowType === 'unit';
        const isLesson = record.rowType === 'lesson';
        const isQuiz = record.rowType === 'quiz';
        const isDemo = (record as any).isDemo === true;
        const isUnitCompleted = record.rowType === 'unitCompleted';

        const iconSrc = isUnit
          ? '/assets/icons/unitOrange.svg'
          : isQuiz
            ? '/assets/icons/Quiz-icon.svg'
            : isUnitCompleted
              ? '/assets/icons/unitComplete.svg'
              : isLesson
                ? null
                : '/assets/icons/lms.svg';

        const lessonPct = isLesson && record?.totalSlides
            ? Math.round(((record?.slidesCompleted ?? 0) / record.totalSlides) * 100)
            : 0;
        const lessonIconStatus = record?.isSkipped ? 'locked' : record?.status;

        if (isUnitCompleted) {
          return {
            children: (
              <div className="flex justify-center items-center gap-2 w-full">
                <Image
                  preview={false}
                  src="/assets/icons/unitComplete.svg"
                  width={16}
                  height={16}
                  alt=""
                />
                <span className="font-roboto text-sm font-medium text-black">{record.title}</span>
              </div>
            ),
            props: {
              colSpan: 12,
            },
          };
        }

        // Normal row rendering
        return (
          <div className="flex justify-start items-center gap-2">
            {(isCourse && !isDemo && !record?.isSkipped)
            || (isUnit && (record?.children?.length ?? 0) > 0) ? (
              <Button
                onClick={(e) => {
                  e.stopPropagation();
                  handleExpand(record.courseId, record.key!, record.rowType);
                }}
                className="bg-transparent border-none cursor-pointer p-0 leading-none"
                style={{
                  boxShadow: 'none',
                  minWidth: 'unset',
                  width: 16,
                  height: 16,
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                aria-label={isExpanded ? 'Collapse' : 'Expand'}
              >
                {isRowLoading ? (
                  <Spin size="small" />
                ) : isExpanded ? (
                  <Image
                    preview={false}
                    src="/assets/icons/drop-down.svg"
                    width={10}
                    height={6}
                    alt=""
                    style={{ display: 'block' }}
                  />
                ) : (
                  <Image
                    preview={false}
                    src="/assets/icons/drop-down.svg"
                    width={10}
                    height={6}
                    alt=""
                    style={{ display: 'block', transform: 'rotate(-90deg)' }}
                  />
                )}
              </Button>
            ) : null}

            {isLesson ? (
              <LessonStatusIcon status={lessonIconStatus} pct={lessonPct} />
            ) : (
              iconSrc && <Image preview={false} src={iconSrc} alt="" width={16} height={16} />
            )}

            <span className="font-roboto text-sm text-black" style={{ fontWeight: 400 }}>
              {record?.title}
            </span>
            {record?.isRetake && (
              <Tag
                style={{
                  color: '#595959',
                  backgroundColor: '#FAFAFA',
                  borderColor: '#D9D9D9',
                  fontSize: 10,
                  height: 16,
                  lineHeight: '16px',
                  padding: '0 6px',
                }}
              >
                Retake
              </Tag>
            )}
          </div>
        );
      },
    },
    {
      title: <ColTitle label="Teacher" />,
      key: 'teacher',
      align: 'center',
      render: (_, record) => {
        const teachers = Array.isArray(record?.Teacher)
          ? record.Teacher
          : record?.Teacher
            ? [record.Teacher]
            : [];

        const renderName = (teacher: any) => {
          const name = `${teacher?.firstName ?? ''} ${teacher?.lastName ?? ''}`.trim();
          return name || '-';
        };

        if (!teachers.length) {
          return <span className="font-roboto text-sm text-black">-</span>;
        }

        if (teachers.length === 1) {
          const name = <span className="font-roboto text-sm text-black">{renderName(teachers[0])}</span>;
          if (!record?.isPreviousTeacher) return name;
          return (
            <Tooltip title="Taught by the student's previous teacher, before moving to the current one">
              <div className="flex flex-col items-center gap-[2px]">
                {name}
                <Tag
                  style={{
                    color: '#0296E5',
                    backgroundColor: 'rgba(2, 150, 229, 0.08)',
                    borderColor: 'rgba(2, 150, 229, 0.4)',
                    fontSize: 10,
                    height: 16,
                    lineHeight: '14px',
                    padding: '0 6px',
                    margin: 0,
                  }}
                >
                  Previous teacher
                </Tag>
              </div>
            </Tooltip>
          );
        }

        const content = (
          <div className="flex flex-col justify-start items-start max-h-[150px] overflow-auto">
            <ul className="list-disc ml-5">
              {teachers.map((t: any) => (
                <li key={t?.id || `${t?.firstName}-${t?.lastName}`}>{renderName(t)}</li>
              ))}
            </ul>
          </div>
        );

        return (
          <Popover content={content} title="Teachers">
            <span className="font-roboto text-sm text-black bg-gray-300 rounded-full px-2 py-1 cursor-pointer h-[24px] w-[24px] aspect-square">
              {teachers.length}
            </span>
          </Popover>
        );
      },
    },
    {
      title: <ColTitle label="Progress" />,
      key: 'progress',
      align: 'center',
      render: (_, record) => {
        if (record.rowType === 'unitCompleted') {
          return { props: { colSpan: 0 } };
        }

        const { rowType } = record;

        // Course → progress bar
        if (!rowType || rowType === 'course') {
          if (record?.isSkipped) {
            return (
              <div className="flex items-center justify-center gap-1.5 w-full">
                <Tooltip title={record?.reason}>
                  <span className="font-roboto font-medium text-sm text-black max-w-[180px] truncate block cursor-default">
                    {record?.reason}
                  </span>
                </Tooltip>
              </div>
            );
          }
          return (
            <div className="flex items-center justify-center gap-1.5 w-full">
              <span className="font-roboto font-semibold text-sm text-black min-w-[35px]">
                {record?.progress ?? 0}
                %
              </span>
              <div className="w-[122px] h-[7px] bg-[#DFE5EE] rounded-sm overflow-hidden">
                <div
                  className="h-[7px] rounded-sm"
                  style={{
                    width: `${record?.progress ?? 0}%`,
                    background: getProgressBarColor(record?.progress ?? 0),
                  }}
                />
              </div>
              <span className="font-roboto font-light text-sm text-black whitespace-nowrap">
                {record?.isCompleted ? '(Completed)' : '(In Progress)'}
              </span>
            </div>
          );
        }

        // Unit → progress bar + "(X/Y Lessons)"
        if (rowType === 'unit') {
          const unitPct = record?.progress ?? 0;
          return (
            <div className="flex items-center justify-center gap-1.5 w-full">
              <div className="w-[122px] h-[7px] bg-[#DFE5EE] rounded-sm overflow-hidden">
                <div
                  className="h-[7px] rounded-sm"
                  style={{ width: `${unitPct}%`, background: getProgressBarColor(unitPct) }}
                />
              </div>
              <span className="font-roboto font-semibold text-sm text-black min-w-[35px]">
                {unitPct}
                %
              </span>
              <span className="font-roboto font-light text-sm text-black whitespace-nowrap">
                (
                {record.completedLessons ?? 0}
                /
                {record.totalLessons ?? 0}
                {' '}
                Lessons)
              </span>
            </div>
          );
        }

        // Lesson → "Slide X / X"
        if (rowType === 'lesson') {
          if (record?.isSkipped) {
            return (
              <div className="flex items-center justify-center gap-1.5 w-full">
                <Tooltip title={record?.reason}>
                  <span className="font-roboto font-medium text-sm text-black max-w-[180px] truncate block cursor-default">
                    {record?.reason || '-'}
                  </span>
                </Tooltip>
              </div>
            );
          }
          const slidePct = record?.totalSlides
            ? Math.round(((record?.slidesCompleted ?? 0) / record.totalSlides) * 100)
            : 0;
          return (
            <div className="flex items-center justify-center gap-1.5 w-full">
              <div className="w-[122px] h-[7px] bg-[#DFE5EE] rounded-sm overflow-hidden">
                <div
                  className="h-[7px] rounded-sm"
                  style={{ width: `${slidePct}%`, background: getProgressBarColor(slidePct) }}
                />
              </div>
              <span className="font-roboto font-semibold text-sm text-black min-w-[35px]">
                {slidePct}
                %
              </span>
              <span className="font-roboto font-light text-sm text-black whitespace-nowrap">
                {record?.status === 'completed'
                  ? '(Completed)'
                  : record?.status === 'current'
                    ? '(In Progress)'
                    : '(Not Started)'}
              </span>
            </div>
          );
        }

        // Quiz → "Marks X / X 👁"
        if (rowType === 'quiz') {
          if (record?.isSkipped) {
            return null;
          }
          return (
            <div className="flex items-center justify-center gap-2 w-full">
              <Image
                preview={false}
                src="/assets/icons/orangeCheck.svg"
                alt=""
                width={16}
                height={16}
              />
              <span className="font-roboto text-sm text-black">
                Marks&nbsp;
                <span className="font-semibold">{record.obtainedMarks ?? 0}</span>
                &nbsp;/&nbsp;
                <span className="font-semibold">{record.totalMarks ?? 0}</span>
              </span>
            </div>
          );
        }

        return null;
      },
    },
    {
      title: <ColTitle label="Start date" />,
      key: 'startDate',
      align: 'center',
      render: (_, record) => {
        if (record.rowType === 'unitCompleted') {
          return { props: { colSpan: 0 } };
        }

        if (record?.isSkipped) {
          return '';
        }

        return (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 8,
              width: '100%',
            }}
            className="whitespace-nowrap"
          >
            {record.startDate && (
              <Image
                preview={false}
                src="/assets/icons/cale-blue.svg"
                width={12}
                height={13}
                alt=""
              />
            )}
            <span className="font-roboto text-sm text-black">
              {record?.startDate ? dayjs(record.startDate).format('DD - MMM - YYYY') : '-'}
            </span>
          </div>
        );
      },
    },
    {
      title: <ColTitle label="End date" />,
      key: 'endDate',
      align: 'center',
      render: (_, record) => {
        if (record.rowType === 'unitCompleted') {
          return { props: { colSpan: 0 } };
        }

        if (record?.isSkipped) {
          return '';
        }

        return (
          <div className="flex items-center justify-center gap-2 whitespace-nowrap w-full">
            {record.endDate && (
              <Image
                preview={false}
                src="/assets/icons/cale-blue.svg"
                width={12}
                height={13}
                alt=""
              />
            )}
            <span className="font-roboto text-sm text-black">
              {record?.endDate ? dayjs(record.endDate).format('DD - MMM - YYYY') : '-'}
            </span>
          </div>
        );
      },
    },
    {
      title: <ColTitle label="Status" />,
      key: 'status',
      align: 'center',
      render: (_, record) => {
        const result = (() => {
          // Quiz and unitCompleted rows — no status
          if (record?.rowType === 'unitCompleted') return null;

          if (record?.rowType === 'quiz') {
            if (record?.isSkipped) return { status: 'notStarted' as StatusKey, label: 'Skipped' };
            return null;
          }

          // Unit status — based on isCompleted / isInProgress
          if (record?.rowType === 'unit') {
            if (record?.isSkipped) return { status: 'notStarted' as StatusKey, label: 'Skipped' };
            if (record?.isCompleted) return { status: 'completed' as StatusKey, label: 'Completed' };
            if (record?.isInProgress) return { status: 'inProgress' as StatusKey, label: 'In Progress' };
            return { status: 'notStarted' as StatusKey, label: 'Not Started' };
          }

          // Lesson status
          if (record?.rowType === 'lesson') {
            if (record?.isSkipped) return { status: 'notStarted' as StatusKey, label: 'Skipped' };
            if (record?.status === 'completed') return { status: 'completed' as StatusKey, label: 'Completed' };
            if (record?.status === 'current') return { status: 'inProgress' as StatusKey, label: 'In Progress' };
            return { status: 'notStarted' as StatusKey, label: 'Not Started' };
          }

          // Course status
          if (!record?.rowType || record?.rowType === 'course') {
            if (record?.isCompleted) return { status: 'completed' as StatusKey, label: 'Completed' };
            if (record?.isSkipped) return { status: 'notStarted' as StatusKey, label: 'Skipped' };
            return { status: 'inProgress' as StatusKey, label: 'In Progress' };
          }

          return null;
        })();

        if (!result) return null;

        return (
          <div className="flex items-center justify-center w-full">
            <StatusBadge status={result.status} label={result.label} />
          </div>
        );
      },
    },
    {
      title: <ColTitle label="Action" />,
      key: 'action',
      align: 'center',
      render: (_, record) => {
        if (record?.rowType === 'unitCompleted') {
          return { props: { colSpan: 0 } };
        }

        if (record?.rowType === 'lesson') {
          return (
            // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
            <div
              className="flex items-center justify-center w-full"
              onClick={() => {
                router.push(
                  `/lessons/general-info?id=${record?.lessonId}&name=${encodeURIComponent(record?.title ?? '')}`,
                );
              }}
            >
              <ViewLessonButton filled={record?.status === 'current'} />
            </div>
          );
        }
        if (record?.rowType === 'quiz') {
          return (
            // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions
            <div
              className="flex items-center justify-center w-full"
              onClick={() => {
                router.push(
                  `/quizzes/view-quiz?id=${record?.attemptQuizId}&name=${encodeURIComponent(record?.title ?? '')}&attemptId=${record?.attemptQuizId}`,
                );
              }}
            >
              <ViewLessonButton label="View Quiz" />
            </div>
          );
        }
        return null;
      },
    },
  ];
  const courseColumns = columns
    .filter((c) => c.key !== 'action')
    .map((c) => (c.key === 'title' ? { ...c, title: <ColTitle label="Courses" /> } : c));

  const onRow = (record: Item) => {
    const isCourse = !record?.rowType || record?.rowType === 'course';
    const isUnit = record?.rowType === 'unit';
    const isUnitCompleted = record?.rowType === 'unitCompleted';
    const isDemo = (record as any)?.isDemo === true;
    const isClickable = isCourse && !isDemo;
    const isQuiz = record?.rowType === 'quiz';
    const isLesson = record?.rowType === 'lesson';

    const rs = isCourse
      ? (ROW_STYLE[record?.color ?? 'green'] ?? ROW_STYLE.green)
      : isUnit
        ? { background: 'rgba(2, 150, 229, 0.15)', border: '1px solid #0296E5' }
        : isUnitCompleted
          ? { background: '#34C759', border: '1px solid #34C759' }
          : { background: '#FFFFFF', border: '1px solid #D9D9D9' };

    const isExpandedUnit = isUnit
      && (record?.children?.length ?? 0) > 0
      && expandedRowKeys.includes(record?.key as React.Key);

    const rowClassName = isCourse
      ? `course-row-${record?.color ?? 'green'}`
      : isUnit
        ? `unit-row${isExpandedUnit ? ' unit-row-expanded' : ''}`
        : isUnitCompleted
          ? 'unit-completed-row'
          : 'lesson-row';

    return {
      className: rowClassName,
      onClick: () => {
        if (isQuiz && record?.attemptQuizId && loginUserRole === 'STUDENT') {
          router.push(
            `/quizzes/view-quiz?id=${record?.attemptQuizId}&name=${encodeURIComponent(record?.title ?? '')}&attemptId=${record?.attemptQuizId}`,
          );
          return;
        }
        if (isLesson && record?.lessonId && loginUserRole === 'STUDENT') {
          router.push(
            `/lessons/general-info?id=${record?.lessonId}&name=${encodeURIComponent(record?.title ?? '')}`,
          );
          return;
        }
        if (isClickable && record?.key !== undefined) {
          handleExpand(record?.courseId, record?.key, record?.rowType);
        }
      },
      style: {
        height: 45,
        cursor:
          isClickable
          || (isQuiz && loginUserRole === 'STUDENT')
          || (isLesson && record?.lessonId && loginUserRole === 'STUDENT')
            ? 'pointer'
            : 'default',
        background: rs.background,
        ...(isUnitCompleted && { textAlign: 'center' as const }),
      } as React.CSSProperties,
    };
  };

  return (
    <div className="bg-white rounded-[10px] p-[19px]" style={{ border: '1px solid #8E8E93' }}>
      {/* Tabs */}
      <div className="flex gap-2.5 mb-2.5 overflow-x-auto pb-1">
        {TAB_LIST?.map((tab) => {
          const isActive = activeTab === tab?.value;

          return (
            <Button
              key={tab.value}
              onClick={() => {
                setActiveTab(tab?.value);
                setExpandedRowKeys([]);
              }}
              className="flex items-center gap-2.5 h-[54px] rounded-[10px] cursor-pointer font-roboto font-medium text-lg tabletlg:text-[16px] mobile:text-[14px] shrink-0 px-[50px] py-[16px] maxTabletlg:px-[20px] maxTabletlg:py-[16px] mobile:!px-[14px] mobile:!py-[10px]"
              style={{
                border: isActive ? TAB_ACTIVE_STYLES[tab.value].border : '1px solid #D5D5D5',
                background: isActive ? TAB_ACTIVE_STYLES[tab.value].background : '#F9F8F8',
                color: isActive ? TAB_ACTIVE_STYLES[tab.value].color : '#5C5E64',
                boxShadow: 'none',
              }}
            >
              {tab?.label}
              <span
                className="inline-flex justify-center items-center w-[22px] h-[22px] rounded-full font-roboto font-medium text-sm"
                style={{
                  border: isActive ? TAB_ACTIVE_STYLES[tab.value].badgeBorder : '1px solid #C3B9B9',
                  backgroundColor: isActive ? TAB_ACTIVE_STYLES[tab.value].badgeBg : '#E6E6E6',
                  color: isActive ? TAB_ACTIVE_STYLES[tab.value].badgeColor : '#5C5E64',
                  lineHeight: '12px',
                  borderColor: isActive ? TAB_ACTIVE_STYLES[tab.value].badgeColor : '#C3B9B9',
                }}
              >
                {tab?.value === 'all'
                  ? data?.counts?.all
                  : tab?.value === 'inProgress'
                    ? data?.counts?.inProgress
                    : data?.counts?.completed}
              </span>
            </Button>
          );
        })}
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="flex justify-center py-10">
          <Spin size="large" />
        </div>
      ) : (
        <div className="overflow-x-auto w-full">
          <Table
            columns={courseColumns}
            dataSource={courses}
            pagination={false}
            expandable={{
              expandedRowKeys,
              expandIcon: () => null,
              rowExpandable: (record) => (record?.children?.length ?? 0) > 0,
              childrenColumnName: '__noChildren',
              // eslint-disable-next-line react/no-unstable-nested-components
              expandedRowRender: (record) => ((record?.children?.length ?? 0) > 0 ? (
                <NestedUnitTable
                  items={record.children!}
                  courseColumns={courseColumns}
                  fullColumns={columns}
                  expandedRowKeys={expandedRowKeys}
                  onRow={onRow}
                />
                ) : null),
            }}
            onRow={onRow}
            rowKey="key"
            locale={{
              emptyText: (
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Progress Found" />
              ),
            }}
            className="courses-table"
            style={{ minWidth: 900 }}
            components={{ header: { cell: HeaderCell } }}
          />
        </div>
      )}
    </div>
  );
}
