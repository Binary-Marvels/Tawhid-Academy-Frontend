/* eslint-disable no-nested-ternary */
/* eslint-disable react/jsx-no-undef */
import React, { useState } from 'react';
import { InfiniteData, useInfiniteQuery } from 'react-query';
import { Pagination, Spin } from 'antd';
import { customMessage as message } from '../../Shared/CustomMessage/CustomMessage';
import SessionNote from './SessionNote';
import AddSessionNoteCard from './AddSessionNoteCard';
import { getSessionNotes, SessionNoteType } from '../../../services/session';
import UpdateSessionNoteModal from './UpdateSessionNoteModal';
import COLORS from '../../../utils/sessionNoteTagColors';

export default function SessionNotesSection({
  lessonAttemptId,
}: {
  lessonAttemptId: number | null;
}) {
  const [editId, setEditId] = useState<number | undefined | null>(null);
  const [pageSize, setPageSize] = useState<number>(10);
  const [take, setTake] = useState<number>(10);
  const [skip, setSkip] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const {
 data, isLoading, isRefetching, isError, refetch,
} = useInfiniteQuery(
    ['sessionNotes', lessonAttemptId, skip, pageSize],
    () => getSessionNotes({
        skip,
        take,
        lessonAttemptId: Number(lessonAttemptId),
      }),

    {
      enabled: !!lessonAttemptId,
      refetchOnWindowFocus: false,
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      keepPreviousData: true,
      getNextPageParam: (lastPage) => lastPage.nextFrom,
      select: (res: InfiniteData<any>) => ({
        pages: res?.pages?.flatMap((page) => page?.sessionNotes || []),
        pageParams: res?.pages[0]?.count ?? 0,
      }),
    },
  );

  const handlePagination = (page: number, size: number) => {
    setSkip(size * (page - 1));
    setTake(size);
    setCurrentPage(page);
    setPageSize(size);
  };
  const count: any = data?.pageParams;
  return (
    <div className="bg-[#F5F5F5] pb-[20px] mt-[20px] px-[28px] rounded-[20px] max-h-[500px] overflow-y-auto">
      <div className="sticky top-0 pt-[20px] pb-[10px] bg-[#F5F5F5] z-10 w-full min-h-[27px] border-solid border-t-0 border-l-0 border-r-0 mb-[20px] border-b-[rgba(149,149,149,0.3)] border-b-[1px]">
        <h3 className="font-[600] text-[#000] opacity-60 text-[16px] leading-[18px]">
          Session Notes
        </h3>
      </div>
      {isLoading || isRefetching ? (
        <div className="flex justify-center items-center h-[320px]">
          <Spin />
        </div>
      ) : isError ? (
        <div className="text-red-500 text-center">Failed to load notes</div>
      ) : (
        <div className="flex items-center flex-wrap minTabletlg:justify-start justify-center gap-[18px]">
          <AddSessionNoteCard lessonAttemptId={lessonAttemptId} refetch={refetch} />

          {data?.pages?.map((note: SessionNoteType, index) => (
            <SessionNote
              key={note?.id}
              id={note?.id}
              type={note?.tag}
              title={note?.title}
              desc={note?.description}
              time={note?.createdAt}
              onEdit={() => setEditId(note?.id)}
              refetch={refetch}
              color={COLORS[index % COLORS.length]}
            />
          ))}
        </div>
      )}

      {editId && (
        <UpdateSessionNoteModal
          open={!!editId}
          noteId={editId}
          onClose={() => setEditId(null)}
          refetch={refetch}
        />
      )}
      <div className="w-full flex justify-end items-center pr-2">
        <Pagination
          className="mb-2 !mt-3"
          current={currentPage}
          pageSize={pageSize}
          total={count}
          showSizeChanger
          showTotal={(total) => `${total} items`}
          onChange={handlePagination}
        />
      </div>
    </div>
  );
}
