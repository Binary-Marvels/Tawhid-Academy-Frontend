import { Table } from 'antd';
import dayjs from 'dayjs';
import React from 'react';
import { useQuery } from 'react-query';
import { ColumnType } from 'antd/es/table';
import { useStore } from '../../../../store/store';
import { GetAllWarnings } from '../../../../services/dashboard';

function SlotWarningHistoryTable({ teacherId }: any) {
  const { data } = useQuery(['getAllWarning'], () => GetAllWarnings({ teacherId }));
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const columns: ColumnType<any>[] = [
    {
      title: 'Student',
      dataIndex: 'student',
      key: 'student',
      align: 'center',
      fixed: 'left',
    },
    {
      title: 'Teacher',
      key: 'teacher',
      dataIndex: 'teacher',
      align: 'center',
      width: 150,
    },
    {
      title: 'Slot Type',
      dataIndex: 'slotType',
      key: 'slotType',
      align: 'center',
    },

    {
      title: 'Date',
      dataIndex: 'slotDate',
      key: 'slotDate',
      align: 'center',
    },

    {
      title: 'Time',
      dataIndex: 'slotTime',
      key: 'slotTime',
      align: 'center',
    },

    {
      title: 'Final',
      dataIndex: 'final',
      key: 'final',
      render: (text: any) => (text ? 'Yes' : 'No'),
      align: 'center',
    },
    {
      title: 'Reason',
      dataIndex: 'reason',
      key: 'reason',

      // fixed: 'right',
      width: 120,
      render: (text: string) => <p>{text}</p>,
    },
    {
      title: 'Remarks',
      dataIndex: 'remarks',
      key: 'remarks',

      width: 120,
      render: (text: string) => <p>{text}</p>,
    },
    {
      title: 'Course',
      dataIndex: 'course',
      key: 'course',
      align: 'center',
    },
  ];
  return (
    <div className="flex justify-center items-center w-full ReportTable mb-2 px-5">
      <Table
        showHeader
        style={{ width: '100%' }}
        columns={columns}
        dataSource={
          data?.slotWarnings.map((slot: any) => ({
            key: slot?.id, // Use a unique identifier
            course: slot?.Slot?.Course?.title,
            slotType: slot?.Slot?.slotType,
            slotDate: `${dayjs(slot?.Slot?.addTimeStart)
              .tz(selectedTimezone)
              .format('MMMM D, YYYY')}`,
            slotTime: `${dayjs(slot?.Slot?.addTimeStart)
              .tz(selectedTimezone)
              .format('hh:mm A')}-${dayjs(slot?.Slot?.addTimeEnd)
              .tz(selectedTimezone)
              .format('hh:mm A')}`,
            student: `${slot?.Student?.firstName} ${slot?.Student?.lastName}`,
            teacher: `${slot?.Teacher?.firstName} ${slot?.Teacher?.lastName}`,
            remarks: slot?.remarks,
            reason: slot?.reason,
            final: slot?.final,
          })) || []
        }
        scroll={{
          x: 'calc(700px + 65%)',
          y: 170,
        }}
        pagination={false}
        rowClassName={(record, index) => (index % 2 === 0 ? 'even-row' : 'odd-row')}
      />
    </div>
  );
}

export default SlotWarningHistoryTable;
