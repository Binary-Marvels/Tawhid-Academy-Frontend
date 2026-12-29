/* eslint-disable react-hooks/exhaustive-deps */
import React, { useEffect, useState } from 'react';
import {
 Button, DatePicker, Dropdown, Empty, Spin, Table, Tag, message,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import {
  EditOutlined,
  EyeOutlined,
  FilePdfOutlined,
  LoadingOutlined,
  MoreOutlined,
  PlusOutlined,
  SettingOutlined,
} from '@ant-design/icons';
import { useQuery } from 'react-query';
import { useRouter } from 'next/router';
import dayjs from 'dayjs';
import { MenuProps } from 'antd/lib';
import { DayjsType as Dayjs } from '../../store/teacherStore.interface';
import { TeacherEvaluation, getTeacherEvaluations } from '../../services/teacherEvaluation';
import { getLoginUser } from '../../utils/loginUser';
import TeacherSelect from '../Shared/TeacherSelect/TeacherSelect';
import TeacherEvaluationForm from './TeacherEvaluationForm';
import TeacherEvaluationView from './TeacherEvaluationView';
import downloadEvaluationPdf from './evaluationPdf';
import {
  EVALUATION_STAFF_ROLES,
  formatEvaluationMonth,
  scoreColor,
  userDisplayName,
} from './evaluationUtils';

const PAGE_SIZE = 10;

// toolbar controls: one height, radius and border
const TOOLBAR_TEACHER_CLASS = [
  '!p-0 !h-[36px] rounded-[8px] border-[#d9d9d9] hover:border-[#029385] w-full',
  '[&_.ant-select-selector]:!h-[34px] [&_.ant-select-selector]:!items-center',
  '[&_.ant-select-selector]:!px-[11px] [&_.ant-select-selector]:!text-[14px]',
  '[&_.ant-select-selection-item]:!text-[rgba(0,0,0,0.88)]',
].join(' ');
const TOOLBAR_BUTTON_CLASS = '!h-[36px] !rounded-[8px] !px-4 flex items-center font-medium';

function TeacherEvaluations() {
  const router = useRouter();
  const { loginUserData, loginUserRole } = getLoginUser();
  const isStaff = EVALUATION_STAFF_ROLES.includes(loginUserRole || '');

  const [page, setPage] = useState(1);
  const [teacherId, setTeacherId] = useState<number | null>(null);
  const [teacherName, setTeacherName] = useState('');
  const [teacherUserId, setTeacherUserId] = useState<number | null>(null);
  const [month, setMonth] = useState<Dayjs | null>(null);

  const [viewId, setViewId] = useState<number | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<TeacherEvaluation | null>(null);
  const [downloadingId, setDownloadingId] = useState<number | null>(null);

  const { data, isLoading, isFetching } = useQuery(
    ['teacher-evaluations', page, teacherUserId, month?.format('YYYY-MM')],
    () => getTeacherEvaluations({
        skip: (page - 1) * PAGE_SIZE,
        take: PAGE_SIZE,
        teacherUserId,
        month: month?.format('YYYY-MM'),
      }),
    {
      enabled: router.isReady,
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      onError: (err: any) => message.error(err?.response?.data?.message),
    },
  );
  const evaluations: TeacherEvaluation[] = data?.evaluations ?? [];

  useEffect(() => {
    if (!router.isReady) return;
    const { query } = router;
    if (!query.teacherUserId || !query.teacherId) return;
    setTeacherUserId(Number(query.teacherUserId));
    setTeacherId(Number(query.teacherId));
    setTeacherName(typeof query.teacherName === 'string' ? query.teacherName : '');
  }, [router.isReady]);

  // opened from a notification: /teacher-evaluations?evaluationId=12
  useEffect(() => {
    if (!router.isReady) return;
    const { evaluationId } = router.query;
    if (evaluationId) setViewId(Number(evaluationId));
  }, [router.isReady, router.query.evaluationId]);

  const closeView = () => {
    setViewId(null);
    if (router.query.evaluationId) {
      router.replace('/teacher-evaluations', undefined, { shallow: true });
    }
  };

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const openAmend = (evaluation: TeacherEvaluation) => {
    setViewId(null);
    setEditing(evaluation);
    setFormOpen(true);
  };

  const handleDownload = async (evaluation: TeacherEvaluation) => {
    setDownloadingId(evaluation.id);
    try {
      await downloadEvaluationPdf(evaluation);
    } catch (error) {
      message.error('Could not create the PDF.');
    } finally {
      setDownloadingId(null);
    }
  };

  const columns: ColumnsType<TeacherEvaluation> = [
    {
      title: 'Month',
      key: 'month',
      render: (_, record) => (
        <span className="font-medium">{formatEvaluationMonth(record.month)}</span>
      ),
    },
    ...(isStaff
      ? [
          {
            title: 'Teacher',
            key: 'teacher',
            render: (_: unknown, record: TeacherEvaluation) => userDisplayName(record.Teacher),
          },
        ]
      : []),
    {
      title: 'Level/Class',
      key: 'levelClass',
      render: (_, record) => record.levelClass || '--',
    },
    {
      title: 'Score',
      key: 'score',
      // an evaluation of text feedback only has no score
      render: (_, record) => (record.maxTotal ? (
        <Tag
          className="!font-semibold !text-[13px] !px-2"
          color={scoreColor(record.totalScore, record.maxTotal)}
        >
          {record.totalScore}
          {' '}
          /
          {record.maxTotal}
        </Tag>
      ) : '--'),
    },
    {
      title: 'Evaluated By',
      key: 'createdBy',
      render: (_, record) => userDisplayName(record.CreatedBy),
    },
    {
      title: 'Date',
      key: 'createdAt',
      render: (_, record) => dayjs(record.createdAt).format('DD MMM YYYY'),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record) => {
        const items: MenuProps['items'] = [
          {
            key: 'view',
            icon: <EyeOutlined />,
            label: 'View',
            onClick: () => setViewId(record.id),
          },
          ...(record.createdById === loginUserData?.id
            ? [
                {
                  key: 'amend',
                  icon: <EditOutlined />,
                  label: 'Amend',
                  onClick: () => openAmend(record),
                },
              ]
            : []),
          ...(isStaff
            ? [
                {
                  key: 'pdf',
                  icon: downloadingId === record.id ? <LoadingOutlined /> : <FilePdfOutlined />,
                  label: 'Download PDF',
                  disabled: downloadingId === record.id,
                  onClick: () => handleDownload(record),
                },
              ]
            : []),
        ];

        return (
          <Dropdown menu={{ items }} trigger={['click']} placement="bottomRight">
            <Button
              type="text"
              size="small"
              icon={<MoreOutlined style={{ fontSize: 18 }} />}
              onClick={(e) => e.stopPropagation()}
            />
          </Dropdown>
        );
      },
    },
  ];

  return (
    <div className="w-full bg-white">
      <div className="flex justify-between items-center gap-3 flex-wrap border-[1px] border-t-[0px] border-x-[0px] border-solid border-[#E5E5EA] min-h-[72px] px-3 py-2">
        <h1 className="text-[15px] font-bold leading-[25px] text-[#029385]">
          {isStaff ? 'Teacher Evaluations' : 'My Monthly Evaluations'}
        </h1>
        <div className="flex items-center gap-2 flex-wrap mobile:w-full">
          {isStaff && (
            <div className="w-[240px] mobile:w-full">
              <TeacherSelect
                teacherId={teacherId}
                setTeacherId={(value) => setTeacherId(value ?? null)}
                teacherName={teacherName}
                setTeacherName={(value) => setTeacherName(value ?? '')}
                setUserId={(value) => {
                  setTeacherUserId(value ? Number(value) : null);
                  setPage(1);
                }}
                autoSelectFirst={false}
                className={TOOLBAR_TEACHER_CLASS}
              />
            </div>
          )}
          <DatePicker
            picker="month"
            format="MMM YYYY"
            placeholder="All months"
            value={month}
            onChange={(value) => {
              setMonth(value ? value.startOf('month') : null);
              setPage(1);
            }}
            className="!h-[36px] !rounded-[8px] w-[170px] mobile:w-full"
          />
          {isStaff && (
            <>
              <Button
                icon={<SettingOutlined />}
                className={TOOLBAR_BUTTON_CLASS}
                onClick={() => router.push('/evaluation-questions')}
              >
                Manage Questions
              </Button>
              <Button
                type="primary"
                icon={<PlusOutlined />}
                className={`${TOOLBAR_BUTTON_CLASS} !bg-[#029385] hover:!bg-[#027a6e]`}
                onClick={openNew}
              >
                New Evaluation
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="p-3">
        <Spin spinning={isLoading || isFetching}>
          <Table
            rowKey="id"
            columns={columns}
            dataSource={evaluations}
            scroll={{ x: 'max-content' }}
            locale={{
              emptyText: (
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No evaluations yet" />
              ),
            }}
            pagination={{
              current: page,
              pageSize: PAGE_SIZE,
              total: data?.count ?? 0,
              showSizeChanger: false,
              onChange: setPage,
            }}
          />
        </Spin>
      </div>

      <TeacherEvaluationView evaluationId={viewId} onClose={closeView} onEdit={openAmend} />
      {isStaff && (
        <TeacherEvaluationForm
          open={formOpen}
          evaluation={editing}
          defaultTeacher={
            teacherUserId ? { userId: teacherUserId, teacherId, name: teacherName } : null
          }
          onClose={() => setFormOpen(false)}
          onSaved={(saved) => {
            setFormOpen(false);
            if (saved?.id) setViewId(saved.id);
          }}
        />
      )}
    </div>
  );
}

export default TeacherEvaluations;
