/* eslint-disable no-nested-ternary */
/* eslint-disable max-len */
import { DatePicker, Form, Table } from 'antd';
import React, {
 Dispatch, Key, SetStateAction, useEffect,
} from 'react';
import moment from 'moment-timezone';
import { ColumnsType } from 'antd/es/table';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import AvailableTeacherSelect from './AvailableTeacherSelect';
import useWindowSize from '../../../../hooks/windowDimensions';

dayjs.extend(utc);
dayjs.extend(timezone);

function TransferClassesTable({
  slotsLoading,
  setSelectedRowKeys,
  setSlots,
  selectedRowKeys,
  slots,
  slotsData,
  handlePagenation,
  pageSize,
  getbySlots,
  endDate,
  setEndDate,
  form,
  reason,
  isRefetching,
  selectedStudent,
}: {
  selectedStudent: any;
  isRefetching?: boolean;
  reason?: string;
  form: any;
  slotsLoading: boolean;
  setSelectedRowKeys: Dispatch<SetStateAction<Key[]>>;
  setSlots: Dispatch<SetStateAction<any[]>>;
  selectedRowKeys: Key[];
  slots: any[];
  slotsData: any;
  pageSize: number;
  getbySlots: any;
  setEndDate: any;
  endDate: any;
  handlePagenation: (pageNumber: number, sizePage: number) => void;
}) {
  const { width: widthWindow } = useWindowSize();

  const handleDateChange = (date: any, record: any, dateString: any) => {
    let utcDateString: any = null;
    if (dateString) {
      utcDateString = date.tz(record.timezone).startOf('day').utc().format();
      setEndDate(utcDateString);
    }
    setSlots((prevSlots: any) => prevSlots.map((slot: any) => (slot.key === record.key
          ? { ...slot, selectedDate: utcDateString }
          : slot)));
  };

  const columns: ColumnsType<any> = [
    {
      title: 'Student',
      dataIndex: 'studentName',
      key: 'studentName',
      fixed: 'left',
      width: 110,
    },
    {
      title: 'Timezone',
      dataIndex: 'timezone',
      key: 'timezone',
      width: 100,
    },
    {
      title: 'Start Date',
      dataIndex: 'addDate',
      key: 'addDate',
      width: 100,
    },
    {
      title: 'End Date',
      dataIndex: 'rRuleEnd',
      key: 'rRuleEnd',
      width: 100,
    },
    {
      title: 'Time',
      dataIndex: 'time',
      key: 'time',
      width: 100,
    },
    {
      title: 'Course',
      dataIndex: 'course',
      key: 'course',
      width: 100,
    },
    {
      title: 'Type',
      dataIndex: 'slotType',
      key: 'slotType',
      width: 100,
    },
    {
      title: 'Transfer from',
      dataIndex: 'newTime',
      key: 'newTime',
      width: 100,
      render: (_: any, record: any) => {
        const disabledDate = (currentDate: any) => {
          const orgAddDate = moment(record.orgAddDate)
            .tz(record.timezone)
            .startOf('day')
            .utc();
          // const rRuleEnd = moment(record.rRuleEnd).tz(record.timezone).startOf('day');
          return (
            currentDate.isBefore(moment().startOf('day'))
            || currentDate.isBefore(orgAddDate)
            || currentDate.isAfter(record?.rRuleEnd)
          );
        };

        return (
          <Form form={form}>
            <Form.Item
              className="-mb-[3px]"
              initialValue={
                reason ? dayjs().tz(record.timezone).startOf('day') : undefined
              }
              name={`datepicker-${record?.key}`}
            >
              <DatePicker
                disabledDate={reason ? () => true : disabledDate}
                allowClear={!reason}
                format="YYYY-MM-DD"
                onChange={(date: any, dateString: any) => handleDateChange(date, record, dateString)}
              />
            </Form.Item>
          </Form>
        );
      },
    },
    {
      title: 'To Teacher',
      key: 'availableTeachers',
      fixed: (widthWindow >= 750 ? 'right' : null) as 'right',
      width: 195,
      render: (_: any, record: any) => (reason ? (
        <div className="w-full">
          <AvailableTeacherSelect
            record={record}
              // endDate={endDate}
            setSlots={setSlots}
            endDate={dayjs().tz(record.timezone).startOf('day')}
            timezone={record.timezone}
            repetitionValue={record.repeat}
            slotsData={slotsData}
          />
        </div>
        ) : record?.selectedDate ? (
          <div className="w-full">
            <AvailableTeacherSelect
              record={record}
              // endDate={endDate}
              setSlots={setSlots}
              endDate={endDate}
              timezone={record.timezone}
              repetitionValue={record.repeat}
              slotsData={slotsData}
            />
          </div>
        ) : (
          'Please Select Date'
        )),
    },
  ];

  const rowSelection: any = {
    selectedRowKeys,
    onChange: (newSelectedRowKeys: React.Key[]) => {
      setSelectedRowKeys(newSelectedRowKeys);
    },
    type: 'checkbox',
    hideSelectAll: true,
  };

  // add
  useEffect(() => {
    const processSlots = async () => {
      if (slotsData?.length > 0) {
        const promises = slotsData?.map(async (slot: any) => {
          // console.log("addTimeStart>>>>>>>>>>>>>>>>>>>", slot?.addTimeStart);
          const dateInTimeZone = slot?.addDate
            && moment(slot?.addDate).tz(slot?.timezone).format('DD-MMM-YYYY');
          // enddate
          const endInTimeZone = slot?.rRuleEnd
            && moment(slot?.rRuleEnd).tz(slot?.timezone).format('DD-MMM-YYYY');

          const selectedTeacher = slots?.find(
            (s: any) => s?.slotId === slot?.id,
          );

          const linkedSlots = slot?.linkedSlots?.map((s: any) => s.id);

          return {
            key: slot?.id,
            slotId: slot?.id,
            linkedSlots,
            course: slot?.Course?.title,
            studentName: `${
              slot?.User?.find((u: any) => u.role === 'STUDENT')?.Student
                ?.firstName
            } ${
              slot?.User?.find((u: any) => u.role === 'STUDENT')?.Student
                ?.lastName
            } (${
              slot?.User?.find((u: any) => u.role === 'STUDENT')?.Student?.User
                ?.username
            })`,
            time: `${moment(slot?.addTimeStart)
              .tz(slot?.timezone)
              .format('h:mm A')} - ${moment(slot?.addTimeEnd)
              .tz(slot?.timezone)
              .format('h:mm A')}`,
            slotType: slot?.slotType,
            addTimeStart: slot?.addTimeStart,
            addTimeEnd: slot?.addTimeEnd,
            addDate: dateInTimeZone,
            selectedTeacherId: selectedTeacher?.selectedTeacherId
              ? selectedTeacher?.selectedTeacherId
              : undefined,
            orgAddDate: slot?.addDate,
            repeat: slot.repeat,
            timezone: slot.timezone,
            endTime: slot.addTimeEnd,
            startTime: slot.addTimeStart,
            timeStartInMin: slot.timeStartInMin,
            timeEndInMin: slot.timeEndInMin,
            rRuleEnd: endInTimeZone || '-',
          };
        });

        const updatedSlots = await Promise?.all(promises);
        if (selectedStudent) {
          setSlots(updatedSlots);
        } else {
          const combinedSlots1 = [...slots, ...updatedSlots];
          const uniqueSlotsMap1 = new Map(
            combinedSlots1.map((slot) => [slot.slotId, slot]),
          );
          const updateDateSlot = Array.from(uniqueSlotsMap1.values());
          setSlots(updateDateSlot);
        }
      } else {
        setSlots([]);
      }
    };

    processSlots();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [getbySlots]);

  return (
    <div className="ReportTable  transferTable  ">
      <Table
        className="tablet:!flex tablet:!flex-col"
        rowSelection={reason ? undefined : rowSelection}
        columns={columns}
        dataSource={slots}
        loading={slotsLoading || isRefetching}
        style={{ width: '100%' }}
        scroll={{
        x: 'calc(720px + 80%)',
      }}
        pagination={{
        pageSize,
        total: getbySlots?.pages[0]?.count,
        showTotal: (total, range) => `${range[0]}-${range[1]} of ${total} items`,
        showTitle: true,
        showSizeChanger: false,
        onChange: (pageNumber: any, sizePage: any) => {
          handlePagenation(pageNumber, sizePage);
        },
      }}
        rowClassName={(record, index) => (index % 2 === 0 ? 'even-row' : 'odd-row')}
      />
    </div>
  );
}

TransferClassesTable.defaultProps = {
  reason: undefined,
  isRefetching: undefined,
};

export default TransferClassesTable;
