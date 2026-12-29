import React, { useState } from 'react';
import dayjs from 'dayjs';
import { Button, TimePicker } from 'antd';
import { MinusCircleOutlined } from '@ant-design/icons';

import { useStore } from '../../../store/store';

function TimePickerCom({
  lastIndex,
  rowtimeIndex,
  time,
  rowIndex,
  addTimeSlot,
  removeTimeSlot,
  updateRowField,
  disabled,
}: {
  updateRowField: any
  lastIndex: number;
  rowtimeIndex: number;
  time: any;
  rowIndex: number;
  addTimeSlot: (rowIndex: number) => void;
  removeTimeSlot: (rowIndex: number, rowtimeIndex: number) => void;
  disabled: boolean
}) {
  const multipleTimeRows = useStore((state: any) => state.multipleTimeRows);
  const setMultipleTimeRows = useStore((state: any) => state.setMultipleTimeRows);

  const [timeStart, setTimeStart] = useState();

  const handleTimeOk = (
    dayIndex: number,
    timeIndex: number,
    field: any,
    value: any,
  ) => {
    setTimeStart(value && dayjs(value[0]));
    const updatedRows = multipleTimeRows.map((row: any, i: any) => {
      let startDateTime: any;
      let endDateTime: any;
      // console.log("dayjs(startDateTime)->", value && dayjs(value[0]).format('h:mm')
      // , "===", timeStart && dayjs(timeStart).format('h:mm'),
      //  dayjs(value[0]).isSame(dayjs(timeStart)));
      if (!(value[0] && value[1])) {
        // console.log("first  condition");
        startDateTime = value && value[0];
        endDateTime = startDateTime && startDateTime.add(30, 'minute');
      } else if (dayjs(value[0]).isSame(dayjs(timeStart))) {
        // console.log("Second  condition");
        startDateTime = value && value[0];
        endDateTime = value && value[1];
      } else {
        // console.log("third condition");
        startDateTime = value && value[0];
        endDateTime = startDateTime && startDateTime.add(30, 'minute');
      }

      return i === dayIndex
        ? {
          ...row,
          [field]:
            field === 'time'
              ? row[field].map((t: any, j: any) => (j === timeIndex
                ? [startDateTime, endDateTime] : t))
              : value,
        }
        : row;
    });
    setMultipleTimeRows(updatedRows);
  };
  return (
    <div
      className={
        rowtimeIndex > 0 ? 'w-full flex flex-col' : 'w-full flex flex-col'
      }
      key={rowtimeIndex}
    >
      <div className="flex w-full">
        <TimePicker.RangePicker
          style={{ width: '100%' }}
          minuteStep={30}
          use12Hours
          disabled={disabled}
          format="h:mm a"
          onOk={(e) => handleTimeOk(rowIndex, rowtimeIndex, 'time', e)}
          value={time}
          onChange={(e) => updateRowField(rowIndex, rowtimeIndex, 'time', e)}
          className={
            rowtimeIndex > 0
              ? 'mobilelg:mb-2 mt-1 relative'
              : 'mobilelg:mb-2 relative'
          }
        />
        {rowtimeIndex >= 1 && (
          <div className="flex justify-center items-center w-[25px] cursor-pointer py-1">
            <MinusCircleOutlined
              className="flex justify-center items-center text-white bg-primary_color border-primary_color rounded-full text-[25px] ml-2"
              onClick={() => removeTimeSlot(rowIndex, rowtimeIndex)}
            />
          </div>
        )}
      </div>
      <div
        className={
          rowtimeIndex > 0
            ? 'flex justify-end items-end'
            : 'w-full flex justify-end items-end'
        }
      >
        {/* First Time this will occurs and after
                     clicking this will disappers and plus icon apppers */}
        {rowtimeIndex === lastIndex && lastIndex >= 0 && (
          <Button
            className="flex justify-center text-[15px] h-0 mt-2 items-center cursor-pointer text-white bg-primary_color hover:!bg-primary_color p-[13px]"
            disabled={disabled}
            onClick={() => addTimeSlot(rowIndex)}
            style={rowtimeIndex > 0 ? { marginRight: '25px' } : {}}
          >
            Add Time
          </Button>
        )}
      </div>
    </div>
  );
}

export default TimePickerCom;
