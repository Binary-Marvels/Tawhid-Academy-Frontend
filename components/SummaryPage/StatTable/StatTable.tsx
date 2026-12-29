/* eslint-disable no-nested-ternary */
import { Table } from 'antd';
import React, { useEffect, useState } from 'react';
import { ColumnsType } from 'antd/lib/table';
import { useStore } from '../../../store/store';

function StatTable() {
  const stats = useStore((state: any) => state.stats);

  const [statUpdate, setUpdateStat] = useState<any>([]);
  const columns: ColumnsType<any> = [
    {
      title: 'Session Type',
      dataIndex: 'sessionType',
      key: 'sessionType',
      align: 'left',
      fixed: 'left',
      render: (value: any, index: any) => (
        <div
          style={{
            backgroundColor: value?.color,
            width: '100%',
            height: '100%',
            fontSize: '14px',
          }}
          className={
            index.key % 2 !== 0
              ? 'flex justify-start items-center w-full  even-col pl-[18px]'
              : 'flex justify-start items-center w-full odd-col   pl-[18px]'
          }
        >
          {value}
        </div>
      ),
      width: 149,
    },
    {
      title: 'Scheduled',
      dataIndex: 'scheduled',
      key: 'agSchedulinge',
      align: 'center',
      width: 120,
      render: (value) => <span className="text-[14px]">{value || '-'}</span>,
    },
    {
      title: 'Complete',
      dataIndex: 'complete',
      key: 'Complete',
      align: 'center',
      width: 120,
      render: (value) => <span className="text-[14px]">{value || '-'}</span>,
    },
    {
      title: 'Teacher NS',
      dataIndex: 'teacher_no_show',
      key: 'teacherNS',
      align: 'center',
      width: 120,
      render: (value) => <span className="text-[14px]">{value || '-'}</span>,
    },
    {
      title: 'Student NS',
      dataIndex: 'student_no_show',
      key: 'studentNS',
      align: 'center',
      width: 120,
      render: (value) => <span className="text-[14px]">{value || '-'}</span>,
    },
    {
      title: 'Incomplete',
      dataIndex: 'incomplete',
      key: 'CompleIncompletete',
      align: 'center',
      width: 120,
      render: (value) => <span className="text-[14px]">{value || '-'}</span>,
    },
    {
      title: 'Unavailable',
      dataIndex: 'unavailable',
      key: 'Unavailable',
      align: 'center',
      width: 120,
      render: (value) => <span className="text-[14px]">{value || '-'}</span>,
    },
    {
      title: 'Free',
      dataIndex: 'free',
      key: 'Free',
      align: 'center',
      width: 100,
      render: (value) => <span className="text-[14px]">{value || '-'}</span>,
    },
    {
      title: 'Total',
      dataIndex: 'total',
      key: 'Total',
      align: 'center',
      fixed: 'right',
      width: 80,
      render: (value, index: any) => (
        <div
          style={{
            backgroundColor: value?.color,
            width: '100%',
            height: '100%',
            fontSize: '14px',
          }}
          className={
            index.key % 2 !== 0
              ? 'flex justify-center items-center w-full even-col'
              : 'flex justify-center items-center w-full odd-col'
          }
        >
          {value || '-'}
        </div>
      ),
    },
  ];

  useEffect(() => {
    const statsUpdated = stats?.map((session: any) => {
      if (session.sessionType) {
        const updatedSessionType = session.sessionType.replaceAll('_', ' ');
        return { ...session, sessionType: updatedSessionType };
      }
      return session;
    });
    setUpdateStat(statsUpdated);
    return () => {};
  }, [stats]);

  return (
    <div className="flex justify-center items-center w-full statTable rounded-[21px]">
      <Table
        dataSource={statUpdate}
        columns={columns}
        style={{ width: '100%', fontSize: '14px' }}
        pagination={false}
        scroll={{
          x: 'calc(500px + 50%)',
        }}
        className="table_row"
        rowClassName={(record, index:any) => (index % 2 !== 0
            ? 'statsTableRowColor'
            // eslint-disable-next-line no-unsafe-optional-chaining
            : index === stats?.length - 1
            ? 'statsTablelastRow '
            : 'statsTableOddRows')}
      />
    </div>
  );
}

export default StatTable;
