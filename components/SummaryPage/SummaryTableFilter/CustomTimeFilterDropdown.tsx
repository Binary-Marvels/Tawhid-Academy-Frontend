/* eslint-disable arrow-body-style */
/* eslint-disable react/no-array-index-key */
import React from 'react';
import { DeleteOutlined } from '@ant-design/icons';
import {
  Button, Select,
} from 'antd';

import dayjs from 'dayjs';
import { useStore } from '../../../store/store';
import { createUtcStringFromDateAndTime } from '../../../utils/timezone.utils';
// BY AFAQ
import useTagCount from '../../../hooks/useTagCount';
import TimePickerCom from './TimePicker';

function CustomTimeFilterDropdown() {
  const setMtrToServer = useStore((state:any) => state.setMtrToServer);
  const multipleTimeRows = useStore((state:any) => state.multipleTimeRows);
  const setMultipleTimeRows = useStore((state:any) => state.setMultipleTimeRows);
  const selectedTimezone = useStore((state:any) => state.selectedTimezone);

  const addRow = () => {
    setMultipleTimeRows([
      ...multipleTimeRows,
      {
        day: undefined,
        time: [undefined],
      },
    ]);
  };

  const removeRow = (rowIndex: number) => {
    const updatedRows = multipleTimeRows.filter(
      (_: any, index: any) => index !== rowIndex,
    );
    setMultipleTimeRows(updatedRows);
  };

  const addTimeSlot = (dayIndex: number) => {
    const updatedRows = [...multipleTimeRows];
    updatedRows[dayIndex].time.push(undefined);
    setMultipleTimeRows(updatedRows);
  };

  const removeTimeSlot = (dayIndex: number, timeIndex: number) => {
    const updatedRows = [...multipleTimeRows];
    updatedRows[dayIndex].time.splice(timeIndex, 1);
    setMultipleTimeRows(updatedRows);
  };

  const updateRowField = (
    dayIndex: number,
    timeIndex: number,
    field: any,
    value: any,
  ) => {
    const updatedRows = multipleTimeRows.map((row: any, i: any) => (i === dayIndex
      ? {
        ...row,
        [field]:
          field === 'time'
            ? row[field].map((t: any, j: any) => (j === timeIndex ? value : t))
            : value,
      }
      : row));
    setMultipleTimeRows(updatedRows);
  };

  const applyFilterHandler = () => {
    setMtrToServer(
      multipleTimeRows.map((t: any) => ({
        day: t?.day,
        time: t?.time?.map((item: any) => (Array.isArray(item)
          ? item.map((i: any) => {
            const result = createUtcStringFromDateAndTime({
              timeStr: dayjs(i).toISOString(),
              timezone: selectedTimezone,
            });
            return result;
          })
          : null)),
      })),
    );
  };

  const dayOptions: any[] = [
    { value: 'Monday', label: 'Monday' },
    { value: 'Tuesday', label: 'Tuesday' },
    { value: 'Wednesday', label: 'Wednesday' },
    { value: 'Thursday', label: 'Thursday' },
    { value: 'Friday', label: 'Friday' },
    { value: 'Saturday', label: 'Saturday' },
    { value: 'Sunday', label: 'Sunday' },
  ];

  const maxTagCount = useTagCount('selectsContainer');

  return (
    <div>
      {multipleTimeRows?.map((row: any, rowIndex: number) => (
        <div key={rowIndex} className="flex w-full">
          <div
            id="selectsContainer"
            className={
              rowIndex > 0
                ? 'flex justify-center items-start py-[10px] border pl-[20px] pr-[0px] w-full mobilelg:flex-col'
                : 'flex justify-center items-start py-[10px] border pl-[20px] pr-[25px] w-full mobilelg:flex-col'
            }
            style={{ borderBottom: ' 2px solid  #F5F6F7' }}
          >
            <Select
              style={{ width: 250 }}
              onChange={(e) => updateRowField(rowIndex, 0, 'day', e)}
              placeholder="Day"
              value={row.day}
              allowClear
              mode="multiple"
              maxTagCount={maxTagCount}
              filterOption={false}
              suffixIcon=""
              className="flex justify-center items-center  text-[18px] font-[500] !rounded-[0px] !text-text_color hover:!text-text_color hover:!border-[#6B7A99] mr-[10px] mobilelg:mb-2 mobilelg:!w-full"
              options={dayOptions}
            />
            <div className="w-full">
              {row.time?.map((time: any, timeIndex: any) => {
                const lastIndex = row.time?.length ? row.time.length - 1 : -1;
                return (
                  <TimePickerCom
                    key={timeIndex}
                    lastIndex={lastIndex}
                    rowtimeIndex={timeIndex}
                    rowIndex={rowIndex}
                    time={time}
                    addTimeSlot={addTimeSlot}
                    removeTimeSlot={removeTimeSlot}
                    updateRowField={updateRowField}
                    disabled={false}
                  />
                );
              })}
            </div>

            {rowIndex > 0 && (
              <div className="flex justify-center items-center cursor-pointer ml-1">
                <DeleteOutlined
                  className="flex justify-center items-center text-white bg-primary_color rounded-full text-[14px] p-1 mt-1 "
                  onClick={() => removeRow(rowIndex)}
                />
              </div>
            )}
          </div>
        </div>
      ))}
      {/* Button for apply the filters and add rows */}
      <div className="flex justify-end items-end py-3 pr-5 gap-x-2">
        {multipleTimeRows.length <= 6 && (
          <Button type="primary" onClick={addRow}>
            Add Row
          </Button>
        )}
        <Button onClick={applyFilterHandler} type="primary">
          Apply
        </Button>
      </div>
    </div>
  );
}

export default CustomTimeFilterDropdown;
