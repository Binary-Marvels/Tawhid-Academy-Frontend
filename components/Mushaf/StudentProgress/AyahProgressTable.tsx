import React from 'react';
import { Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { CheckCircleFilled } from '@ant-design/icons';
import { ARABIC_FONT, AYAH_STATUS_COLORS } from '../../../utils/mushaf.constants';

interface AyahProgress {
  verseKey: string;
  verseNumber: number;
  arabicText: string;
  // from the api: the verse's translation by the chosen translator
  translation: { id: number; name: string | null; text: string } | null;
  status: 'completed' | 'not_started' | 'in_progress';
  completedAt: string | null;
}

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
};

const cellStyles = {
  onHeaderCell: () => ({ style: HEADER_CELL_STYLE }),
  onCell: () => ({ style: CELL_STYLE }),
};

function getStatusLabel(status?: string) {
  switch (status) {
    case 'completed':
      return 'Completed';
    case 'in_progress':
      return 'In Progress';
    default:
      return 'Not Started';
  }
}

const AYAH_COLUMNS: ColumnsType<AyahProgress> = [
  {
    title: 'Ayah',
    dataIndex: 'verseNumber',
    width: 70,
    ...cellStyles,
    render: (number: number) => String(number).padStart(2, '0'),
  },
  {
    title: 'Arabic Text',
    dataIndex: 'arabicText',
    key: 'arabic',
    width: 300,
    ...cellStyles,
    ellipsis: true,
    render: (arabicText: string) => (
      <span
        dir="rtl"
        className={`${ARABIC_FONT} block text-right text-[20px] leading-[36px] text-[#0F172A]`}
        style={{
          direction: 'rtl',
          overflow: 'hidden',
          whiteSpace: 'nowrap',
          textOverflow: 'ellipsis',
          width: '100%',
        }}
      >
        {arabicText || '—'}
      </span>
    ),
  },
  {
    title: 'Translation',
    dataIndex: 'translation',
    key: 'translation',
    width: 340,
    ...cellStyles,
    // up to two lines, the full text on hover
    render: (translation: AyahProgress['translation']) => (translation?.text ? (
      <span
        dir="auto"
        title={translation.name ? `${translation.text} (${translation.name})` : translation.text}
        className="line-clamp-2 text-[14px] leading-[20px] text-[#1E293B]"
      >
        {translation.text}
      </span>
    ) : '—'),
  },
  {
    title: 'Status',
    dataIndex: 'status',
    key: 'status',
    align: 'center',
    width: 130,
    ...cellStyles,
    render: (status: string) => {
      const label = getStatusLabel(status);

      return (
        <Tag
          icon={status === 'completed' ? <CheckCircleFilled /> : undefined}
          style={{
            ...AYAH_STATUS_COLORS[label],
            borderRadius: 5,
            fontSize: 12,
            marginInlineEnd: 0,
          }}
        >
          {label}
        </Tag>
      );
    },
  },
  {
    title: 'Date completed',
    dataIndex: 'completedAt',
    key: 'date',
    align: 'center',
    width: 180,
    ...cellStyles,
    render: (completedAt: string | null) => (completedAt ? new Date(completedAt).toLocaleDateString() : '—'),
  },
];

function AyahProgressTable({
  verses,
  total,
  page,
  pageSize,
  isChapterLoading,
  onPagination,
  onOpenVerse,
}: {
  verses: AyahProgress[];
  total: number;
  page: number;
  pageSize: number;
  isChapterLoading: boolean;
  onPagination: (page: number, pageSize: number) => void;
  // the session opens a clicked verse in the mushaf; the student dashboard has no reader
  onOpenVerse?: (verseKey: string) => void;
}) {
  return (
    <Table<AyahProgress>
      columns={AYAH_COLUMNS}
      dataSource={verses}
      rowKey="verseKey"
      loading={isChapterLoading}
      pagination={{
        current: page,
        pageSize,
        total,
        showSizeChanger: false,
        hideOnSinglePage: false,
        onChange: onPagination,
      }}
      onRow={(verse) => (onOpenVerse
        ? { onClick: () => onOpenVerse(verse.verseKey), className: 'cursor-pointer' }
        : {})}
      scroll={{ x: 1020 }}
      className="w-full"
    />
  );
}

AyahProgressTable.defaultProps = {
  onOpenVerse: undefined,
};

export default AyahProgressTable;
