/* eslint-disable consistent-return */
/* eslint-disable no-restricted-syntax */
import React, { useEffect, useState } from 'react';
import { Empty, Pagination, Spin } from 'antd';
import { InfiniteData, useInfiniteQuery } from 'react-query';
import LmsCard from '../Shared/LmsCard/LmsCard';
import SubjectHeader from './SubjectHeader';
import LmsFooter from '../Shared/LmsFooter/LmsFooter';
import { getSubjects } from '../../services/subjects';
import useDebounce from '../../utils/debounce';
import useHeaderHeight from '../../hooks/useHeaderHeight';

function Subjects() {
  const [selectedType, setSelectedType] = useState<string>('');
  const [pageSize, setPageSize] = useState<number>(10);
  const [take, setTake] = useState<number>(10);
  const [skip, setSkip] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [searchSubject, setSearchSubject] = useState<string | undefined>(undefined);
  const debouncedSubjSearchTerm = useDebounce(searchSubject, 300);
  const { headerRef, headerHeight } = useHeaderHeight();
  const [calWidth, setCalWidth] = useState<number>(100);

  useEffect(() => {
    const divWidth = document.getElementById('divWidth');

    if (divWidth instanceof Element) {
      const resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width } = entry.contentRect;
          setCalWidth(width);
        }
      });

      resizeObserver.observe(divWidth);

      // cleanup
      return () => {
        resizeObserver.disconnect();
      };
    }
  }, []);

  const { data, isRefetching, isLoading } = useInfiniteQuery(
    ['getSubjects', skip, pageSize, selectedType, debouncedSubjSearchTerm],
    () => getSubjects({
        type: selectedType,
        skip,
        take,
        search: debouncedSubjSearchTerm,
      }),
    {
      select: (res: InfiniteData<any>) => ({
        pages: res?.pages?.map((val) => val?.subjects)?.flat(),
        pageParams: res?.pages[0]?.count,
      }),
      getNextPageParam: (lastPage) => lastPage.nextFrom,
      refetchOnWindowFocus: false,
    },
  );

  const selectOptions = [
    { label: 'Flowise', value: 'FLOWISE' },
    { label: 'Manual', value: 'MANUAL' },
  ];

  useEffect(() => {
    const calc = Math.floor(calWidth / 275);
    if (calWidth > 564) {
      if (calc === 6) {
        setTake(18);
        setPageSize(18);
      } else if (calc === 5) {
        setTake(15);
        setPageSize(15);
      } else if (calc === 4) {
        setTake(12);
        setPageSize(12);
      } else if (calc === 3) {
        setTake(9);
        setPageSize(9);
      } else if (calc === 2) {
        setTake(10);
        setPageSize(10);
      }
    }
  }, [calWidth]);

  const handlePagination = (page: number, size: number) => {
    setSkip(size * (page - 1));
    setTake(size);
    setCurrentPage(page);
    setPageSize(size);
  };

  const count: any = data?.pageParams;
  const subjectData: any = data?.pages;
  return (
    <div id="divWidth" className="relative w-full h-full overflow-y-hidden">
      <SubjectHeader
        title="Subjects"
        selectOptions={selectOptions}
        buttonText="Add new Subject"
        setSelectedType={setSelectedType}
        searchSubject={searchSubject}
        setSearchSubject={setSearchSubject}
        ref={headerRef}
      />
      {isLoading || isRefetching ? (
        <Spin className="flex justify-center h-full items-center w-full relative" />
      ) : (
        <div className="w-full h-full overflow-y-hidden bg-[#FFFFFF] border rounded-[20px] relative ">
          <div
            className="w-full h-full overflow-y-auto"
            style={{ paddingTop: `${headerHeight}px` }}
          >
            {subjectData?.length > 0 ? (
              <>
                <div className="p-4 min-h-[calc(100vh-618px)]">
                  <div className="flex w-full h-full justify-start items-center flex-wrap gap-[20px]">
                    {subjectData?.map((item: any) => (
                      <LmsCard card={item} type="subject" key={item?.id} />
                    ))}
                  </div>
                </div>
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
              </>
            ) : (
              <div className="p-4 min-h-[calc(100vh-658px)] flex justify-center items-center">
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Subjects Found!" />
              </div>
            )}
            <div className="mt-[20px]">
              <LmsFooter />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Subjects;
