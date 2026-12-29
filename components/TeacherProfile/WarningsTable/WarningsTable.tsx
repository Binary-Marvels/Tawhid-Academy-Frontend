import {
 Empty, message, Table, Popconfirm, Button,
} from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import { ColumnType } from 'antd/es/table';
import React, { useState } from 'react';
import {
 InfiniteData, useInfiniteQuery, useMutation, useQuery, useQueryClient,
} from 'react-query';
import moment from 'moment-timezone';
import { getWarnings, DeleteWarning } from '../../../services/dashboard';
import { getSlotTypeColor } from '../../../utils/summary.worker.utils';
import { getUserMe } from '../../../services/viewProfile';

function WarningsTable({
 selectedTeacher, selectedTimezone, endDate, startDate,
}: any) {
  const [pageSize, setPageSize] = useState<number>(10);
  const [take, setTake] = useState<number>(10);
  const [skip, setSkip] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState(1);

  const queryClient = useQueryClient();

  const { data, isLoading, isRefetching } = useInfiniteQuery(
    ['warnings', selectedTeacher, skip, pageSize, selectedTimezone, startDate, endDate],
    () => getWarnings({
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

  const { mutate: removeWarning, isLoading: isDeleting } = useMutation(
    (id: number) => DeleteWarning(id),
    {
      onSuccess: () => {
        message.success('Warning deleted successfully');
        queryClient.invalidateQueries('warnings');
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message || 'Failed to delete warning');
      },
    },
  );

  const { data: getMe } = useQuery(['getMe'], () => getUserMe());

  const canDeleteWarning = ['HR', 'ADMIN'].includes(getMe?.role);

  const actionColumn: ColumnType<any> = {
    title: 'Action',
    key: 'action',
    align: 'center',
    width: 100,
    fixed: 'right',
    render: (_, record) => (
      <Popconfirm
        title="Delete Warning"
        description="Are you sure you want to delete this warning?"
        okText="Yes"
        cancelText="No"
        onConfirm={() => removeWarning(record.id)}
      >
        <Button danger type="text" icon={<DeleteOutlined />} />
      </Popconfirm>
    ),
  };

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
      width: 150,
      render: (text) => <p>{text}</p>,
    },
    {
      title: 'Remarks',
      dataIndex: 'remarks',
      key: 'remarks',
      align: 'center',
      render: (text) => <p>{text}</p>,
    },
    {
      title: 'Course',
      dataIndex: 'course',
      key: 'course',
      align: 'center',
    },
  ];

  if (canDeleteWarning) {
    columns.push(actionColumn);
  }

  const count: any = data?.pageParams;
  const tableData = data?.pages?.map((item: any, index: number) => ({
      key: index,
      id: item?.id,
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
      remarks: item?.remarks && item?.remarks,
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
          Warnings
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
        loading={isLoading || isRefetching || isDeleting}
        locale={{
          emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Warnings" />,
        }}
        className="customLogsTable"
      />
    </div>
  );
}

export default WarningsTable;
