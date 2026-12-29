import React, { useState } from 'react';
import { useInfiniteQuery } from 'react-query';
import dayjs from 'dayjs';
import { getLmsLogs } from '../../services/logs';
import useWindowSize from '../../hooks/windowDimensions';
import LmsLogsHeader from './LmsLogsHeader';
import LmsLogsTable from './LmsLogsTable';

function LmsLogs() {
  const [pageSize, setPageSize] = useState<number>(10);
  const [take, setTake] = useState<number>(10);
  const [skip, setSkip] = useState<number>(0);
  const [actions, setActions] = useState<any | null>(null);
  const [usersId, setUserId] = useState<any | null>(null);
  const [startDate, setStartDate] = useState<any>(dayjs()?.startOf('day'));
  const [endDate, setEndDate] = useState<any>(dayjs()?.endOf('day'));
  const { width } = useWindowSize();
  const [currentPage, setCurrentPage] = useState(1);

  const { data, isLoading, isRefetching } = useInfiniteQuery(
    ['get-lms-logs', skip, pageSize, actions, usersId, startDate, endDate],
    () => getLmsLogs({
      skip,
      take,
      actions,
      usersIds: usersId,
      startDate: startDate && dayjs(startDate)?.startOf('day')?.toISOString(),
      endDate: endDate && dayjs(endDate)?.endOf('day')?.toISOString(),
    }),
    {
      keepPreviousData: true,
      getNextPageParam: (lastPage: any) => lastPage.nextFrom,
    },
  );

  const handlePagination = (pageNumber: number, sizePage: number) => {
    setSkip(take * (pageNumber - 1));
    if (sizePage) {
      setTake(sizePage || 10);
      setPageSize(sizePage);
    } else {
      setTake(sizePage * pageNumber || 10);
    }
  };

  const handleUserChange = (val: any) => {
    setSkip(0);
    setTake(10);
    setCurrentPage(1);
    setUserId(val);
  };

  return (
    <div className="flex justify-center items-center flex-col w-full mb-[30px]">
      <LmsLogsHeader
        onActionsChange={setActions}
        startDate={startDate}
        endDate={endDate}
        onDateChange={(start, end) => {
          setStartDate(start);
          setEndDate(end);
        }}
        onUserChange={handleUserChange}
        width={width}
      />
      <LmsLogsTable
        data={data}
        isLoading={isLoading}
        isRefetching={isRefetching}
        pageSize={pageSize}
        currentPage={currentPage}
        onPageChange={(pageNumber, sizePage) => {
          setCurrentPage(pageNumber);
          handlePagination(pageNumber, sizePage);
        }}
      />
    </div>
  );
}

export default LmsLogs;
