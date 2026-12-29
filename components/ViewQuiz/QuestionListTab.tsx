/* eslint-disable no-nested-ternary */
import React, { useMemo, useState } from 'react';
import { Table } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import AnswerBadge from './AnswerBadge';
import TablePagination from './TablePagination';

interface QuestionListRow {
  id: string | number;
  index: number;
  question: string;
  questionType: string;
  yourAnswer?: { imageUrl?: string; label?: string };
  correctAnswer?: { imageUrl?: string; label?: string };
  isCorrect: boolean;
  earnedPoints: number;
  totalPoints: number;
  timeTaken: string;
}

interface QuestionListTabProps {
  lessonTitle: string;
  correctedCount: number;
  incorrectedCount: number;
  rows: QuestionListRow[];
  pageSize?: number;
}

type StatusFilter = 'all' | 'correct' | 'incorrect';

function QuestionListTab({
  lessonTitle,
  correctedCount,
  incorrectedCount,
  rows,
  pageSize = 8,
}: QuestionListTabProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [currentPage, setCurrentPage] = useState(1);

  const filteredRows = useMemo(() => {
    if (statusFilter === 'correct') return rows.filter((row) => row.isCorrect);
    if (statusFilter === 'incorrect') return rows.filter((row) => !row.isCorrect);
    return rows;
  }, [rows, statusFilter]);

  const totalEntries = filteredRows.length;
  const totalPages = Math.max(1, Math.ceil(totalEntries / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredRows.slice(start, start + pageSize);
  }, [filteredRows, safePage, pageSize]);

  const handleFilterToggle = (filter: StatusFilter) => {
    setStatusFilter((prev) => (prev === filter ? 'all' : filter));
    setCurrentPage(1);
  };

  const columns: ColumnsType<QuestionListRow> = [
    {
      title: '#',
      dataIndex: 'index',
      key: 'index',
      width: 50,
      render: (value: number) => String(value).padStart(2, '0'),
    },
    {
      title: 'Question',
      dataIndex: 'question',
      key: 'question',
    },
    {
      title: 'Question Type',
      dataIndex: 'questionType',
      key: 'questionType',
      align: 'center',
    },
    {
      title: 'Your Answer',
      dataIndex: 'yourAnswer',
      key: 'yourAnswer',
      align: 'center',
      render: (value: QuestionListRow['yourAnswer'], row) => (
        <div className="flex justify-center">
          <AnswerBadge
            imageUrl={value?.imageUrl}
            label={value?.label}
            variant={row.isCorrect ? 'correct' : 'incorrect'}
            wrap={row.questionType === 'SHORT_QUESTION'}
          />
        </div>
      ),
    },
    {
      title: 'Correct Answer',
      dataIndex: 'correctAnswer',
      key: 'correctAnswer',
      align: 'center',
      render: (value: QuestionListRow['correctAnswer'], row) => (
        <div className="flex justify-center">
          <AnswerBadge
            imageUrl={value?.imageUrl}
            label={value?.label}
            variant="neutral"
            wrap={row.questionType === 'SHORT_QUESTION'}
          />
        </div>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'isCorrect',
      key: 'status',
      align: 'center',
      render: (isCorrect: boolean, row: QuestionListRow) => {
        if (row.questionType === 'SHORT_QUESTION') {
          const isFull = row.earnedPoints >= row.totalPoints && row.totalPoints > 0;
          const isZero = row.earnedPoints <= 0;
          const colorClass = isFull
            ? 'border-[#13B23B] bg-[#13B23B1A] text-[#13B23B]'
            : isZero
              ? 'border-[#F50000] bg-[#FEECEB] text-[#F50000]'
              : 'border-[#F5A623] bg-[#F5A6231A] text-[#F5A623]';

          return (
            <span
              className={`text-[14px] leading-[12px] font-normal px-3 py-[3px] rounded-[5px] border-solid border-[0.5px] whitespace-nowrap ${colorClass}`}
            >
              {row.earnedPoints}
              /
              {row.totalPoints}
            </span>
          );
        }

        return (
          <span
            className={`text-[14px] leading-[12px] font-normal px-3 py-[3px] rounded-[5px] border-solid border-[0.5px] ${
              isCorrect
                ? 'border-[#13B23B] bg-[#13B23B1A] text-[#13B23B]'
                : 'border-[#F50000] bg-[#FEECEB] text-[#F50000]'
            }`}
          >
            {isCorrect ? 'Correct' : 'Incorrect'}
          </span>
        );
      },
    },
    {
      title: 'Time Taken',
      dataIndex: 'timeTaken',
      key: 'timeTaken',
      align: 'center',
    },
  ];

  return (
    <div className="h-full bg-white rounded-b-[15px] p-[30px] mobile:p-[15px]">
      <div className="text-[16px] font-semibold text-[#202224] mb-4">
        Quiz for
        {' '}
        {lessonTitle}
      </div>

      <div className="flex items-center gap-3 mb-5">
        <button
          type="button"
          onClick={() => handleFilterToggle('correct')}
          className={`flex items-center gap-2 px-4 py-2 rounded-[8px] border-solid text-[13px] font-medium cursor-pointer bg-white ${
            statusFilter === 'correct'
              ? 'border-2 border-[#34C759] text-[#34C759]'
              : 'border border-[#E4E5E7] text-[#4A4A4A]'
          }`}
        >
          Correct
          <span className="bg-[#F1F1F1] text-[#4A4A4A] text-[11px] font-semibold rounded-full w-[22px] h-[22px] flex items-center justify-center">
            {String(correctedCount).padStart(2, '0')}
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleFilterToggle('incorrect')}
          className={`flex items-center gap-2 px-4 py-2 rounded-[8px] border-solid text-[13px] font-medium cursor-pointer bg-white ${
            statusFilter === 'incorrect'
              ? 'border-2 border-[#FF3B30] text-[#FF3B30]'
              : 'border border-[#E4E5E7] text-[#4A4A4A]'
          }`}
        >
          Incorrect
          <span className="bg-[#F1F1F1] text-[#4A4A4A] text-[11px] font-semibold rounded-full w-[22px] h-[22px] flex items-center justify-center">
            {String(incorrectedCount).padStart(2, '0')}
          </span>
        </button>
      </div>

      <Table
        columns={columns}
        dataSource={paginatedRows}
        rowKey="id"
        pagination={false}
        scroll={{
          x: 'calc(1000px + 20%)',
        }}
        className="quiz-question-list-table"
      />

      <div className="mt-4">
        <TablePagination
          currentPage={safePage}
          totalPages={totalPages}
          pageSize={pageSize}
          totalEntries={totalEntries}
          onPageChange={setCurrentPage}
        />
      </div>
    </div>
  );
}

export default QuestionListTab;

QuestionListTab.defaultProps = {
  pageSize: undefined,
};
