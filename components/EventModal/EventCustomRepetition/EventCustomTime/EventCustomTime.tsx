/* eslint-disable max-len */
import { MinusCircleOutlined, PlusCircleOutlined } from '@ant-design/icons';
import { Form, Image } from 'antd';
import dayjs from 'dayjs';
import React, { Dispatch, useEffect } from 'react';
import moment from 'moment-timezone';
import { useStore } from '../../../../store/store';

function EventCustomTime({
  rowIndex,
  row,
  addRow,
  removeRow,
  setCustomRepetitionStartDate,
  setCustomRepetitionEndDate,
  customRepetitionStartDate,
  customRepetitionEndDate,
  handleOK,
  form,
  customRepetitionDate,
  userTz,
  time,
  setTime,
}: {
  form: any;
  handleOK: (value: any, rowIndex: any) => void;
  rowIndex: number;
  row: any;
  addRow: (value: any) => void;
  removeRow: (rowIndex: number) => void;
  setCustomRepetitionStartDate: Dispatch<any>;
  setCustomRepetitionEndDate: Dispatch<any>;
  customRepetitionStartDate: any;
  customRepetitionEndDate: any;
  customRepetitionDate: any;
  userTz?: string | undefined;
  time: any
  setTime:any
}) {
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const setRows = useStore((state: any) => state.setRows);
  const rows = useStore((state: any) => state.rows);
  // useEffect(() => {
  //   const data = [customRepetitionStartDate, customRepetitionEndDate];

  //   if (updateRowField && rowIndex != null && data != null) {
  //     updateRowField(rowIndex, 'time', data);
  //   }
  //   return () => { };
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [customRepetitionStartDate, rowIndex, customRepetitionEndDate]);

  useEffect(() => {
    if (row?.time?.length > 0 && !userTz) {
      setCustomRepetitionStartDate(row?.time[0]);
      setCustomRepetitionEndDate(row?.time[1]);
      setTime({
        startTime: moment(row?.time[0]?.format()).tz(selectedTimezone),
        endTime: moment(row?.time[1]?.format()).tz(selectedTimezone),
      });
    } else if (row?.time?.length > 0 && userTz) {
      const convertedStartTime = moment(row.time[0].format()).tz(userTz);
      const convertedEndTime = moment(row.time[1].format()).tz(userTz);
      setCustomRepetitionStartDate(convertedStartTime);
      setCustomRepetitionEndDate(convertedEndTime);
      setRows(
        rows?.map((rowItem: any, ind: number) => {
          if (ind === +rowIndex) {
            return { ...rowItem, time: [convertedStartTime, convertedEndTime] };
          }
          return rowItem;
        }),
      );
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
      className="flex justify-center items-center py-[10px] border px-[20px] w-full"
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
            value={row?.time.length > 0 ? moment(row?.time[0]).format('HH:mm') : ''}
            onChange={(e) => handleStartTimeChange({ e, rowIndex })}
            step="1800"
            required
          />
          <input
            type="time"
            className="!shadow-none font-[500] text-[13px] !outline-none"
            style={{ width: '48%', border: 'none' }}
            value={row?.time.length > 0 ? moment(row?.time[1]).format('HH:mm') : ''}
            onChange={(e) => handleEndTimeChange({ e, rowIndex })}
            required
            step="1800"
            disabled={!row?.time[0]}
          />
        </div>

        {/* <TimePicker.RangePicker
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
        /> */}
      </Form.Item>
      {customRepetitionDate !== null
        && customRepetitionStartDate !== null
        && rows.length > 0
        && userTz
        && rowIndex === rows.length - 1 && (
          <div
            className={
              customRepetitionDate
                ? 'flex justify-center items-center w-[25px] cursor-pointer'
                : 'flex justify-center items-center w-[25px]  cursor-not-allowed'
            }
          >
            <PlusCircleOutlined
              className="flex justify-center items-center text-white bg-[#00000096] border-[#00000096] rounded-full text-[25px]"
              onClick={() => {
                const formattedDate = row.date
                  ? moment(row.date.format())
                    .tz(userTz || selectedTimezone)
                    .add(1, 'day')
                    .startOf('day')
                  : moment(customRepetitionDate)
                    .tz(userTz || selectedTimezone)
                    .add(1, 'day')
                    .startOf('day');

                const startTime = moment(customRepetitionStartDate.format())
                  .tz(userTz || selectedTimezone)
                  .set({
                    date: formattedDate.date(),
                    year: formattedDate.year(),
                    month: formattedDate.month(),
                  });
                const endTime = moment(customRepetitionEndDate.format())
                  .tz(userTz || selectedTimezone)
                  .set({
                    date: formattedDate.date(),
                    year: formattedDate.year(),
                    month: formattedDate.month(),
                  });

                addRow({
                  date: formattedDate.utc(),
                  time: {
                    startTime: startTime.utc(),
                    endTime: endTime.utc(),
                  },
                });
              }}
            />
          </div>
          // <div
          //   className={
          //     customRepetitionDate
          //       ? 'flex justify-center items-center w-[25px] cursor-pointer'
          //       : 'flex justify-center items-center w-[25px]  cursor-not-allowed'
          //   }
          // >
          //   <PlusCircleOutlined
          //     className="flex justify-center items-center text-white bg-[#00000096] border-[#00000096] rounded-full text-[25px]"
          //     onClick={() => {
          //       // console.log("I am calling");
          //       const formattedDate = row.date
          //         ? dayjs(row.time[0].format())
          //             .tz(userTz || selectedTimezone)
          //             .add(1, 'day')
          //             .startOf('day')
          //         : dayjs(customRepetitionDate)
          //             .tz(userTz || selectedTimezone)
          //             .add(1, 'day')
          //             .startOf('day');

          //       const getDate: any = dayjs(formattedDate.format())
          //         .tz(userTz || selectedTimezone)
          //         .format('DD');
          //       const getMonth: any = dayjs(formattedDate.format())
          //         .tz(userTz || selectedTimezone)
          //         .get('month');
          //       const getYear: any = dayjs(formattedDate.format())
          //         .tz(userTz || selectedTimezone)
          //         .get('year');
          //       const startTime = dayjs(customRepetitionStartDate.format())
          //         .tz(userTz || selectedTimezone)
          //         .set('date', getDate)
          //         .set('year', getYear)
          //         .set('month', getMonth);
          //       const endTime = dayjs(customRepetitionEndDate.format())
          //         .tz(userTz || selectedTimezone)
          //         .set('date', getDate)
          //         .set('year', getYear)
          //         .set('month', getMonth);

          //       // console.log("formattedDate===>>>", formattedDate?.format());
          //       addRow({
          //         date: formattedDate,
          //         time: { startTime, endTime },
          //       });
          //     }}
          //   />
          // </div>
        )}
      {rows.length > 1 && (
        <div className="flex justify-center items-center w-[25px] cursor-pointer">
          {rowIndex === rows.length - 1 && (
            <MinusCircleOutlined
              className="flex justify-center items-center text-white bg-[#00000096] border-[#00000096] rounded-full text-[25px]"
              onClick={() => removeRow(rowIndex)}
            />
          )}
          {rowIndex !== rows.length - 1 && (
            <MinusCircleOutlined
              className="flex justify-center items-center text-white bg-[#00000096] border-[#00000096] rounded-full text-[25px]"
              onClick={() => removeRow(rowIndex)}
            />
          )}
        </div>
      )}
    </div>
  );
}

EventCustomTime.defaultProps = {
  userTz: false,
};

export default EventCustomTime;
