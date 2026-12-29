/* eslint-disable import/order */
/* eslint-disable import/no-extraneous-dependencies */
/* eslint-disable max-len */
import { Form, Image } from 'antd';
import dayjs from 'dayjs';
import moment from 'moment-timezone';
import React, { Dispatch, useEffect } from 'react';
import { useStore } from '../../../../../store/store';

function CustomTime({
  rowIndex,
  row,
  setCustomRepetitionStartDate,
  setCustomRepetitionEndDate,
  handleOK,
  form,
  rows,
  userTz,
  setTime,
  time,
}: {
  form: any;
  handleOK: (value: any, rowIndex: any) => void;
  rowIndex: number;
  row: any;
  setCustomRepetitionStartDate: Dispatch<any>;
  setCustomRepetitionEndDate: Dispatch<any>;
  rows: any;
  userTz?: string | undefined;
  setTime: any;
  time: any;
}) {
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const setRows = useStore((state: any) => state.setRows);

  useEffect(() => {
    if (row?.time?.length > 0 && !userTz) {
      setCustomRepetitionStartDate(row?.time[0]);
      setCustomRepetitionEndDate(row?.time[1]);
      setTime({
        startTime: moment(row?.time[0]?.format()).tz(selectedTimezone),
        endTime: moment(row?.time[1]?.format()).tz(selectedTimezone),
      });
    } else if (row?.time?.length > 0 && userTz) {
      const convertedStartTime = moment(row?.time[0]?.format())?.tz(userTz);
      const convertedEndTime = moment(row?.time[1]?.format())?.tz(userTz);
      setCustomRepetitionStartDate(convertedStartTime);
      setCustomRepetitionEndDate(convertedEndTime);
      rows[+rowIndex].time = [convertedStartTime, convertedEndTime];
      setRows(rows);
      setTime({
        startTime: convertedStartTime,
        endTime: convertedEndTime,
      });
      form.setFieldsValue({
        [`time-${rowIndex}`]: [
          dayjs(convertedStartTime || '', {
            format: 'h:mm a',
          }).tz(userTz),
          dayjs(convertedEndTime || '', {
            format: 'h:mm a',
          }).tz(userTz),
        ],
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userTz]);

  const handleStartTimeChange = ({ e, rowIndex: index }: any) => {
    // Get the new date value in the desired format
    const newStartTime = moment(e.target.value, 'HH:mm').toDate();
    handleOK([newStartTime, time?.endTime], index);
    form.validateFields([`time-${rowIndex}`]);
  };

  const handleEndTimeChange = ({ e, rowIndex: index }: any) => {
    const newEndTime = moment(e.target.value, 'HH:mm').toDate();
    const sd = moment().set({
      hours: +time.startTime.format('HH:mm').split(':')[0],
      minutes: +time.startTime.format('HH:mm').split(':')[1],
    });
    const ed = moment().set({
      hours: +e.target.value.split(':')[0],
      minutes: +e.target.value.split(':')[1],
    });
    if (time?.startTime && ed.isSameOrBefore(sd)) {
      const halfHourBeforeStart = moment(newEndTime).subtract(30, 'minutes').toDate();
      handleOK([halfHourBeforeStart, newEndTime], index);
    } else {
      handleOK([time?.startTime, newEndTime], index);
    }
    form.validateFields([`time - ${rowIndex}`]);
  };

  return (
    <div
      className="flex justify-center items-center py-[10px]  border pl-[2px] pr-[55px]   w-full "
      style={{ borderBottom: ' 2px solid  #F5F6F7' }}
    >
      <div className="flex justify-center items-center w-[30px] h-[30px]">
        <Image
          src="/assets/icons/time.svg"
          alt="img"
          preview={false}
          width={30}
          height={30}
        />
      </div>
      <Form.Item
        name={`time-${rowIndex}`}
        className="w-full modalDatePicker !mb-[0px]"
        initialValue={
          row.time.length > 0 && [
            dayjs(row.time[0] || '', { format: 'h:mm a' })
              .tz(userTz || selectedTimezone)
              .format('HH:mm'),
            dayjs(row.time[1] || '', { format: 'h:mm a' })
              .tz(userTz || selectedTimezone)
              .format('HH:mm'),
          ]
        }
        rules={[{ required: true, message: 'Select your time!' }]}
      >
        <div className="flex gap-x-[8px] w-full">
          <input
            type="time"
            className="!shadow-none font-[500]  text-[13px]  !outline-none"
            style={{ width: '48%', border: 'none' }}
            value={moment(time?.startTime).format('HH:mm') || ''}
            onChange={(e) => handleStartTimeChange({ e, rowIndex })}
            required
            step="1800"
          />
          <input
            type="time"
            className="!shadow-none font-[500] text-[13px] !outline-none"
            style={{ width: '48%', border: 'none' }}
            value={moment(time?.endTime).format('HH:mm') || ''}
            onChange={(e) => handleEndTimeChange({ e, rowIndex })}
            required
            step="1800"
          />
        </div>
      </Form.Item>
      {/* <Form.Item
        name={`time-${rowIndex}`}
        className="w-full modalDatePicker !mb-[0px]"
        // new changes
        initialValue={
          row.time.length > 0 && [
            dayjs(row.time[0] || '', {
              format: 'h:mm a',
            }).tz(userTz || selectedTimezone),
            dayjs(row.time[1] || '', {
              format: 'h:mm a',
            }).tz(userTz || selectedTimezone),
          ]
        }
        rules={[{ required: true, message: 'Select your time!' }]}
      >
        <TimePicker.RangePicker
          className="!shadow-none !outline-none"
          style={{ width: '100%', border: 'none' }}
          use12Hours
          format="h:mm a"
          minuteStep={30}
          value={row.time}
          onOk={(e: any) => {
            handleOK(e, `${rowIndex}`);
            form.validateFields([`time-${rowIndex}`]);
          }}
        />
      </Form.Item> */}
    </div>
  );
}

CustomTime.defaultProps = {
  userTz: false,
};

export default CustomTime;
