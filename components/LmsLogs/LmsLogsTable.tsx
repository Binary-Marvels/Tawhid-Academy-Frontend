import { Empty, Table } from 'antd';
import React from 'react';
import dayjs from 'dayjs';
import getLmsRoleBgColor from '../../utils/lmsLogs.utils';

type AlignType = 'left' | 'center' | 'right';

type ColumnType = {
  title: string;
  dataIndex: string;
  key: string;
  align?: AlignType;
  width?: number;
  render?: (text: any) => React.ReactNode;
};

const columns: ColumnType[] = [
  {
    title: 'Date',
    dataIndex: 'createdDate',
    key: 'createdDate',
    align: 'center',
    width: 200,
  },
  {
    title: 'Action By',
    dataIndex: 'username',
    key: 'username',
    align: 'center',
    width: 200,
  },
  {
    title: 'Role',
    dataIndex: 'role',
    key: 'role',
    align: 'center',
    width: 150,
    render: (text: string) => (
      <span
        className={`px-[10px] py-[6px] inline-block !w-[93px] !h-[27px] text-white text-[12px] font-[700] rounded-[4.5px] ${getLmsRoleBgColor(text)}`}
      >
        {text}
      </span>
    ),
  },
  {
    title: 'Action',
    dataIndex: 'action',
    key: 'action',
    align: 'center',
    width: 200,
  },
  {
    title: 'Description',
    dataIndex: 'description',
    key: 'description',
    align: 'left',
    width: 350,
  },
];

type Props = {
  data: any;
  isLoading: boolean;
  isRefetching: boolean;
  pageSize: number;
  currentPage: number;
  onPageChange: (pageNumber: number, sizePage: number) => void;
};

function LmsLogsTable({
  data,
  isLoading,
  isRefetching,
  pageSize,
  currentPage,
  onPageChange,
}: Props) {
  const flattedData = data?.pages?.map((val: any) => val?.logs)?.flat();

  return (
    <Table
      dataSource={flattedData?.map((item: any) => {
        const { ActionUser } = item;
        const formatDate = dayjs(item?.createdAt).format('ddd DD-MMM-YYYY');
        const formatTime = dayjs(item?.createdAt).format('hh:mm A');
        const fullName = ActionUser?.Teacher?.firstName && ActionUser?.Teacher?.lastName
          ? `${ActionUser.Teacher.firstName} ${ActionUser.Teacher.lastName} (${ActionUser?.username})`
          : ActionUser?.username;
        return {
          key: item?.id,
          createdDate: `${formatDate}    ${formatTime}`,
          username: fullName,
          role: ActionUser?.role,
          action: item?.action?.replaceAll('_', ' '),
          description: (
            // eslint-disable-next-line react/no-danger
            <div dangerouslySetInnerHTML={{ __html: item?.description }} />
          ),
        };
      })}
      className="customLogsTable"
      columns={columns}
      pagination={{
        pageSize,
        total: data?.pages?.[0]?.count,
        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
        showTitle: true,
        showSizeChanger: true,
        current: currentPage,
        onChange: onPageChange,
      }}
      scroll={{ x: 'calc(1000px + 10%)' }}
      style={{ width: '100%' }}
      loading={isLoading || isRefetching}
      rowClassName={(record, index) => (index % 2 === 0 ? 'custom-even' : 'custom-odd')}
      locale={{
        emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No LMS Logs" />,
      }}
    />
  );
}

export default LmsLogsTable;
