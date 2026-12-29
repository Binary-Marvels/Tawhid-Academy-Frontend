/* eslint-disable react/require-default-props */
import { useInfiniteQuery } from 'react-query';
import {
  Empty,
  message,
  Pagination,
  Row,
  Spin,
} from 'antd';
import React, { useCallback, useMemo, useState } from 'react';
import StudentLibraryCard from './StudentLibraryCard';
import { getLibraryBooks, getPopularLibraryBooks, getStudentLibraryBooks } from '../../services/library';

interface StudentLibraryListProps {
  pagination?: boolean;
  totalItems?: number;
  defaultPageSize?: number;
  libraryType?: 'student' | 'saved' | 'current';
  skipItemId?: number;
  isPopular?: boolean;
}

function StudentLibraryList({
  pagination = true,
  totalItems,
  defaultPageSize = 10,
  libraryType = 'student',
  skipItemId,
  isPopular = false,
}: StudentLibraryListProps) {
  const [take, setTake] = useState<number>(totalItems || defaultPageSize);
  const [skip, setSkip] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(totalItems || defaultPageSize);

  const {
    data,
    isLoading,
  } = useInfiniteQuery(
    ['get-all-library-books', skip, pageSize, libraryType],
    () => (
      // eslint-disable-next-line no-nested-ternary
      libraryType === 'student' && !isPopular
        ? getLibraryBooks({ skip, take })
        : isPopular
          ? getPopularLibraryBooks({ skip, take })
          : getStudentLibraryBooks(libraryType === 'saved' ? { isSaved: true } : { isCurrent: true })
    ),
    {
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: true,
      refetchOnReconnect: false,
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
      select: (res) => ({
        pages: res?.pages?.map((val) => val?.data)?.flat(),
        pageParams: res?.pages[0]?.count,
      }),
    },
  );

  const flattenedLibraryData = (data?.pages || []).filter((card) => {
    const cardData = libraryType !== 'student' ? card?.Book : card;
    return cardData?.id !== skipItemId;
  });
  if (libraryType !== 'student') {
    flattenedLibraryData.forEach((card) => {
      const cardData = card?.Book;
      if (cardData) {
        card.id = cardData.id;
        card.title = cardData.title;
        card.description = cardData.description;
        card.Image = cardData.Image;
        card.File = cardData.File;
      }
    });
  }

  const handlePagination = useCallback((page: number, size: number) => {
    setSkip(size * (page - 1));
    setTake(size);
    setCurrentPage(page);
    setPageSize(size);
  }, []);

  const count: any = useMemo(
    () => (data?.pageParams ? data?.pageParams : data?.pages?.length),
    [data],
  );

  return (
    <div>
      <Spin spinning={isLoading}>
        {count > 0 ? (
          <Row gutter={[0, 24]} className="p-4">
            {flattenedLibraryData?.map((cardData) => (
              <StudentLibraryCard
                key={cardData?.id}
                id={cardData?.id}
                image={cardData?.Image?.url ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/${cardData?.Image?.url}` : '/assets/images/dummy.jpg'}
                title={cardData?.title}
                description={cardData?.description}
                isSaved={cardData?.isSaved}
                fileUrl={cardData?.File?.url}
              />
            ))}
          </Row>
        ) : (
          <Empty description="No Books" image={Empty.PRESENTED_IMAGE_SIMPLE} />
        )}
        {pagination && count > 0 && (
          <div className="w-full flex justify-end items-center pr-2">
            <Pagination
              className="!mt-2"
              current={currentPage}
              pageSize={pageSize}
              defaultPageSize={defaultPageSize}
              total={count}
              showSizeChanger
              showTotal={(total) => `${total} items`}
              onChange={handlePagination}
            />
          </div>
        )}
      </Spin>
    </div>
  );
}

export default StudentLibraryList;
