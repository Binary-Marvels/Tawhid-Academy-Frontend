import React from 'react';
import { LeftOutlined, RightOutlined } from '@ant-design/icons';

interface TablePaginationProps {
  currentPage: number;
  totalPages: number;
  pageSize: number;
  totalEntries: number;
  onPageChange: (page: number) => void;
}

function getPageList(current: number, total: number): (number | 'ellipsis')[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages = new Set<number>([1, 2, total - 1, total, current - 1, current, current + 1]);
  const sorted = Array.from(pages)
    .filter((page) => page >= 1 && page <= total)
    .sort((a, b) => a - b);

  const result: (number | 'ellipsis')[] = [];
  sorted.forEach((page, idx) => {
    if (idx > 0 && page - sorted[idx - 1] > 1) {
      result.push('ellipsis');
    }
    result.push(page);
  });

  return result;
}

function TablePagination({
  currentPage,
  totalPages,
  pageSize,
  totalEntries,
  onPageChange,
}: TablePaginationProps) {
  const start = totalEntries === 0 ? 0 : (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalEntries);
  const pageList = getPageList(currentPage, totalPages);

  return (
    <div className="flex items-center justify-end gap-4 flex-wrap">
      <span className="text-[13px] text-text_color_secondary">
        Showing
        {' '}
        {start}
        {' '}
        to
        {' '}
        {end}
        {' '}
        of
        {' '}
        {totalEntries}
        {' '}
        entries
      </span>

      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="w-[28px] h-[28px] rounded-[6px] border border-solid border-[#E4E5E7] bg-white flex items-center justify-center text-[#8C8C8C] disabled:opacity-40 cursor-pointer"
        >
          <LeftOutlined className="!text-[10px]" />
        </button>

        {pageList.map((page, idx) => (page === 'ellipsis' ? (
          // eslint-disable-next-line react/no-array-index-key
          <span key={`ellipsis-${idx}`} className="w-[28px] h-[28px] flex items-center justify-center text-[#8C8C8C]">
            ...
          </span>
        ) : (
          <button
            type="button"
            key={page}
            onClick={() => onPageChange(page)}
            className={`w-[28px] h-[28px] rounded-[6px] border-solid text-[13px] font-medium cursor-pointer ${
              page === currentPage
                ? 'bg-[#34C759] text-white border-[#34C759]'
                : 'bg-white text-[#4A4A4A] border border-[#E4E5E7]'
            }`}
          >
            {page}
          </button>
        )))}

        <button
          type="button"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="w-[28px] h-[28px] rounded-[6px] border border-solid border-[#E4E5E7] bg-white flex items-center justify-center text-[#8C8C8C] disabled:opacity-40 cursor-pointer"
        >
          <RightOutlined className="!text-[10px]" />
        </button>
      </div>
    </div>
  );
}

export default TablePagination;
