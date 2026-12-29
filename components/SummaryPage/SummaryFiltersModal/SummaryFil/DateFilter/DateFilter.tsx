import { DatePicker } from 'antd';
import React from 'react';
import { useStore } from '../../../../../store/store';

const { RangePicker } = DatePicker;

const DateFilter = React.memo(() => {
  const summaryDateRange = useStore((state: any) => state.summaryDateRange);
  const newSummaryDateRange = useStore(
    (state: any) => state.newSummaryDateRange,
  );
  const setNewSummaryDateRange = useStore(
    (state: any) => state.setNewSummaryDateRange,
  );
  const monthWeekBtn = useStore((state: any) => state.monthWeekBtn);

  // Memoize rangePickerHandle to avoid unnecessary re-creation
  const rangePickerHandle = React.useCallback((date: any) => {
    setNewSummaryDateRange(date);
  }, [setNewSummaryDateRange]);

  return (
    <div className="flex justify-start items-center flex-col w-full gap-y-[10px] px-[5px]  ">
      <div className="flex justify-start items-center w-full text-[#334466] text-[16px] font-[700]">
        Date
      </div>
      <div className="flex justify-start items-center w-full summaryFilter gap-x-[10px]">
        <RangePicker
          style={{ width: "100%", maxWidth: "500px" }}
          format="MMM DD, YYYY"
          value={newSummaryDateRange
            ? [newSummaryDateRange[0], newSummaryDateRange[1]]
            : [summaryDateRange[0], summaryDateRange[1]]}
          onChange={rangePickerHandle}
          allowClear={false}
          disabled={
            monthWeekBtn !== null
            && ['weekly', 'monthly'].includes(monthWeekBtn)
          }
        />
      </div>
    </div>
  );
});

export default DateFilter;
