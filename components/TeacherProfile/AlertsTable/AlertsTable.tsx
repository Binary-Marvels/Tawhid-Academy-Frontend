import { Empty, message, Table } from 'antd';
import { ColumnType } from 'antd/es/table';
import React, { useState } from 'react';
import { InfiniteData, useInfiniteQuery } from 'react-query';
import moment from 'moment-timezone';
import { getUnpaidSlots } from '../../../services/dashboard';
import { getSlotTypeColor } from '../../../utils/summary.worker.utils';

function AlertsTable({
 selectedTeacher, selectedTimezone, endDate, startDate,
}: any) {
  const [pageSize, setPageSize] = useState<number>(10);
  const [take, setTake] = useState<number>(10);
  const [skip, setSkip] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);

  const { data, isLoading, isRefetching } = useInfiniteQuery(
    ['unpaidSlots', selectedTeacher, skip, pageSize, selectedTimezone, startDate, endDate],
    () => getUnpaidSlots({
        skip,
        take,
        teacherId: selectedTeacher,
        startDate,
        endDate,
      }),
    {
      select: (res: InfiniteData<any>) => ({
        pages: res?.pages?.map((val) => val?.slotWarnings).flat(),
        pageParams: res?.pages[0]?.count,
      }),
      getNextPageParam: (lastPage) => lastPage.nextFrom,

      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      enabled: !!selectedTeacher && !!startDate && !!endDate,
    },
  );

  const columns: ColumnType<any>[] = [
    {
      title: 'Student',
      dataIndex: 'student',
      key: 'student',
      align: 'center',
      width: 120,
      fixed: 'left',
    },
    {
      title: 'Teacher',
      dataIndex: 'teacher',
      key: 'teacher',
      align: 'center',
    },
    {
      title: 'Slot Type',
      dataIndex: 'slotType',
      key: 'slotType',
      align: 'center',
      render: (text) => {
        const color = getSlotTypeColor({ tag: text });
        return (
          <span
            style={{ background: `${color}` }}
            className="px-[10px] py-[6px] inline-block !w-[93px] !h-[27px] text-white text-[12px] font-[700] rounded-[4.5px]"
          >
            {text?.replaceAll('_', ' ')}
          </span>
        );
      },
    },
    {
      title: 'Date',
      dataIndex: 'date',
      key: 'date',
      align: 'center',
    },
    {
      title: 'Time',
      dataIndex: 'time',
      key: 'time',
      align: 'center',
    },
    {
      title: 'Reason',
      dataIndex: 'reason',
      key: 'reason',
      align: 'center',
      // fixed: 'right',
      width: 150,
      render: (text) => <p>{text}</p>,
    },
    {
      title: 'Course',
      dataIndex: 'course',
      key: 'course',
      align: 'center',
      width: 250,
      ellipsis: true,
    },
  ];
  const count: any = data?.pageParams;

  const tableData = data?.pages?.map((item: any, index: number) => ({
      key: index,
      time: `${moment(item?.Slot?.addTimeStart).tz(selectedTimezone).format('hh:mm A')} - ${moment(
        item?.Slot?.addTimeEnd,
      )
        .tz(selectedTimezone)
        .format('hh:mm A')}`,
      student: `${item?.Student?.firstName} ${item?.Student?.lastName}`,
      date: moment(item?.Slot?.addTimeStart).tz(selectedTimezone).format('YYYY-MM-DD'),
      slotType: `${item?.Slot?.slotType}`,
      course: item?.Slot?.Course?.title,
      teacher: `${item?.Teacher?.firstName} ${item?.Teacher?.lastName}`,
      reason: item?.reason || 'N/A',
    })) || [];

  const handlePageination = (pageNumber: number, sizePage: number) => {
    setSkip(take * (pageNumber - 1));
    if (sizePage) {
      setTake(sizePage || 10);
      setPageSize(sizePage);
    } else {
      setTake(sizePage * pageNumber || 10);
    }
  };

  return (
    <div className="!overflow-hidden rounded-[21px] bg-white">
      <div className="flex justify-between items-center w-full">
        <h2 className="py-[20px] pl-5 !text-text_color !font-[600] text-[25px] tablet:text-[20px] mobile:text-[16px]">
          Un-Paid Slots
        </h2>
      </div>
      <Table
        columns={columns}
        dataSource={tableData}
        pagination={{
          pageSize,
          current: currentPage,
          total: count,
          showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
          showTitle: true,
          showSizeChanger: true,
          onChange: (pageNumber: any, sizePage: any) => {
            setCurrentPage(pageNumber);
            handlePageination(pageNumber, sizePage);
          },
        }}
        scroll={{
          x: 'calc(1000px + 30%)',
        }}
        loading={isLoading || isRefetching}
        locale={{
          emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Unpaid Slots" />,
        }}
        className="customLogsTable"
      />
    </div>
  );
}

export default AlertsTable;
