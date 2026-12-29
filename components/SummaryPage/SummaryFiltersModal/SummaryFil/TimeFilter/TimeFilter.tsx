/* eslint-disable react/no-array-index-key */
import React, { memo } from 'react'; // Import memo
import { Button, Select } from 'antd';
import { DeleteOutlined } from '@ant-design/icons';
import { useStore } from '../../../../../store/store';
// import { createUtcStringFromDateAndTime } from '../../../../../utils/timezone.utils';
import TimePickerCom from '../../../SummaryTableFilter/TimePicker';

const TimeFilter = memo(() => { // Wrap the component with memo
  const isWorkingHours = useStore((state: any) => state.isWorkingHours);
  // const setMtrToServer = useStore((state: any) => state.setMtrToServer);
  const multipleTimeRows = useStore((state: any) => state.multipleTimeRows);
  const setMultipleTimeRows = useStore((state: any) => state.setMultipleTimeRows);
  // const selectedTimezone = useStore((state: any) => state.selectedTimezone);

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

  // const applyFilterHandler = () => {
  //   setMtrToServer(
  //     multipleTimeRows.map((t: any) => ({
  //       day: t?.day,
  //       time: t?.time?.map((item: any) => (Array.isArray(item)
  //         ? item.map((i: any) => {
  //           const result = createUtcStringFromDateAndTime({
  //             timeStr: dayjs(i).toISOString(),
  //             timezone: selectedTimezone,
  //           });
  //           return result;
  //         })
  //         : null)),
  //     })),
  //   );
  // };

  const dayOptions: any[] = [
    { value: 'Monday', label: 'Monday' },
    { value: 'Tuesday', label: 'Tuesday' },
    { value: 'Wednesday', label: 'Wednesday' },
    { value: 'Thursday', label: 'Thursday' },
    { value: 'Friday', label: 'Friday' },
    { value: 'Saturday', label: 'Saturday' },
    { value: 'Sunday', label: 'Sunday' },
  ];

  return (
    <div className={`flex justify-start items-center flex-col w-full gap-y-[5px]  p-[5px] ${isWorkingHours ? "bg-[#DAE3F1] rounded-[5px]  cursor-not-allowed" : ""}`}>
      <div className="flex justify-start items-center w-full text-[#334466] text-[16px] font-[700]">
        Time
      </div>
      <div className="flex justify-start items-center w-full summaryFilter">
        <div className="flex justify-center items-center flex-col w-full">
          {multipleTimeRows?.map((row: any, rowIndex: number) => (
            <div key={rowIndex} className="flex w-full">
              <div
                className="flex justify-center items-start py-[10px] w-full mobilelg:flex-col"
                style={{ borderBottom: `2px solid ${isWorkingHours ? "#DAE3F1" : "#F5F6F7"}` }}
              >
                <Select
                  style={{ width: 250 }}
                  onChange={(e) => updateRowField(rowIndex, 0, 'day', e)}
                  disabled={isWorkingHours}
                  placeholder="Day"
                  value={row.day}
                  allowClear
                  mode="multiple"
                  maxTagCount={1}
                  filterOption={false}
                  className="flex justify-center items-center text-[18px] font-[500] pt-[3px] !rounded-[0px] !text-text_color hover:!text-text_color hover:!border-[#6B7A99] mr-[10px] mobilelg:mb-2 mobilelg:!w-full"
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
                        disabled={isWorkingHours}
                      />
                    );
                  })}
                </div>

                {rowIndex > 0 && (
                  <div className="flex justify-center items-center cursor-pointer ml-1">
                    <DeleteOutlined
                      className="flex justify-center items-center text-white bg-primary_color rounded-full text-[14px] p-1 mt-1"
                      onClick={() => removeRow(rowIndex)}
                    />
                  </div>
                )}
              </div>
            </div>
          ))}
          {/* Button for applying the filters and adding rows */}
          <div className="flex justify-end items-end w-full py-3 gap-x-2">
            {multipleTimeRows.length <= 6 && (
              <Button disabled={isWorkingHours} type="primary" onClick={addRow}>
                Add Row
              </Button>
            )}
            {/* <Button disabled={isWorkingHours} onClick={applyFilterHandler} type="primary">
              Save Time
            </Button> */}
          </div>
        </div>
      </div>
    </div>
  );
});

export default TimeFilter;
