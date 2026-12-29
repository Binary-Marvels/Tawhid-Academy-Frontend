/* eslint-disable no-lone-blocks */
/* eslint-disable max-len */
// // components/CustomTable.js
import { Table } from 'antd';
import { TableProps } from 'antd/lib';
import React from 'react';
// import useWindowSize from '../../../hooks/windowDimensions';

function TeacherStatsTable({
  teachersStats, count, handlePageination, loading, currentPage, setCurrentPage,
}: any) {
  // const { height } = useWindowSize();
  const fixedColumns: TableProps<any>['columns'] = [
    {
      title: 'Teacher',
      dataIndex: 'teacher',
      render: (_, record) => (
        <div className="flex justify-start items-start w-full h-[330px] font-semibold">
          {record?.teacher}
        </div>
      ),
      key: 'teacher',
      onCell: (record) => ({
        rowSpan:
          record.statIndex % record.teacherStats === 0
            ? record.teacherStats
            : 0,
      }),
      align: 'left',
      width: 200,
      fixed: 'left',
    },
    {
      title: 'Session Type',
      dataIndex: 'sessionType',
      key: 'sessionType',
      width: 170,
      fixed: 'left',
      align: 'left',
      render: (_, record) => (
        <div className={record?.sessionType === 'TOTAL' ? 'font-semibold' : ''}>
          {record?.sessionType}
        </div>
      ),
    },
    {
      title: 'Scheduled',
      dataIndex: 'scheduled',
      key: 'scheduled',
      width: 120,
      align: 'center',
      render: (_, record) => (
        <div className={record?.sessionType === 'TOTAL' ? 'font-semibold' : ''}>
          {record?.scheduled}
        </div>
      ),
    },
    {
      title: 'Complete',
      dataIndex: 'complete',
      key: 'complete',
      width: 120,
      render: (_, record) => (
        <div className={record?.sessionType === 'TOTAL' ? 'font-semibold' : ''}>
          {record?.complete}
        </div>
      ),
      align: 'center',
    },
    {
      title: 'Teacher NS',
      dataIndex: 'teacherNS',
      key: 'teacherNS',
      width: 120,
      render: (_, record) => (
        <div className={record?.sessionType === 'TOTAL' ? 'font-semibold' : ''}>
          {record?.teacherNS}
        </div>
      ),
      align: 'center',
    },
    {
      title: 'Student NS',
      dataIndex: 'studentNS',
      key: 'studentNS',
      width: 120,
      render: (_, record) => (
        <div className={record?.sessionType === 'TOTAL' ? 'font-semibold' : ''}>
          {record?.studentNS}
        </div>
      ),
      align: 'center',
    },
    {
      title: 'Incomplete',
      dataIndex: 'incomplete',
      key: 'incomplete',
      width: 120,
      render: (_, record) => (
        <div className={record?.sessionType === 'TOTAL' ? 'font-semibold' : ''}>
          {record?.incomplete}
        </div>
      ),
      align: 'center',
    },
    {
      title: 'Unavailable',
      dataIndex: 'unavailable',
      key: 'unavailable',
      width: 120,
      render: (_, record) => (
        <div className={record?.sessionType === 'TOTAL' ? 'font-semibold' : ''}>
          {record?.unavailable}
        </div>
      ),
      align: 'center',
    },
    {
      title: 'Free',
      dataIndex: 'free',
      key: 'free',
      width: 100,
      render: (_, record) => (
        <div className={record?.sessionType === 'TOTAL' ? 'font-semibold' : ''}>
          {record?.free}
        </div>
      ),
      align: 'center',
    },
    {
      title: 'Total',
      dataIndex: 'total',
      key: 'total',
      width: 100,
      fixed: 'right',
      className: 'rounded-tr-xl',
      render: (_, record) => (
        <div className={record?.sessionType === 'TOTAL' ? 'font-semibold' : ''}>
          {record?.total}
        </div>
      ),
      align: 'center',
    },
  ];

  return (
    <div className="ReportsTable overflow-x-auto overflow-y-auto w-full ReportTable">
      <Table
        bordered
        dataSource={teachersStats?.flatMap((teacher: any) => teacher?.stats?.map((stat: any, statIndex: number) => ({
          key: Math.random(),
          statIndex,
          teacherStats: teacher?.stats && teacher?.stats?.length,
          teacher: teacher?.teacher,
          sessionType: stat?.sessionType || '-',
          scheduled: stat?.scheduled || '-',
          complete: stat?.complete || '-',
          teacherNS: stat?.teacher_no_show || '-',
          studentNS: stat?.student_no_show || '-',
          incomplete: stat?.incomplete || '-',
          unavailable: stat?.unavailable || '-',
          free: stat?.free || '-',
          total: stat?.total || '-',
        })))}
        columns={fixedColumns}
        scroll={{
          x: 'calc(1000px + 20%)',
          y: 'calc(100vh - 355px)',
        }}
        rowKey="id"
        loading={loading}
        // pagination={false}
        pagination={{
          pageSize: 14,
          current: currentPage,
          total: count && count * 14,
          // showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
          showTitle: true,
          showSizeChanger: false,
          onChange: (pageNumber: any) => {
            setCurrentPage(pageNumber);
            handlePageination(pageNumber);
          },
        }}
        className="analytics_stats"
        rowClassName={(record, index) => (index % 2 === 0 ? 'even-row' : 'odd-row')}
      />
    </div>
  );
}

export default TeacherStatsTable;
