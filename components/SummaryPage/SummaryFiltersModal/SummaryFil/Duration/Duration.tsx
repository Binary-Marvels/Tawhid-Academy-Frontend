import { Button } from 'antd';
import dayjs from 'dayjs';
import React from 'react';
import { useStore } from '../../../../../store/store';

const Duration = React.memo(() => {
  const monthWeekBtn = useStore((state: any) => state.monthWeekBtn);
  const setMonthWeekBtn = useStore((state: any) => state.setMonthWeekBtn);
  const setNewSummaryDateRange = useStore(
    (state: any) => state.setNewSummaryDateRange,
  );

  // Memoize handleMonthWeek to avoid re-creating the function on every render
  const handleMonthWeek = React.useCallback(
    (button: any) => {
      if (monthWeekBtn === button) {
        setMonthWeekBtn(null);
        setNewSummaryDateRange(null);
      } else {
        setMonthWeekBtn(button);

        let startOfRange;
        let endOfRange;

        if (button === 'weekly') {
          // startOfRange = dayjs().startOf('isoWeek');
          // endOfRange = dayjs().endOf('isoWeek');
          startOfRange = dayjs().startOf('week'); // Start on Sunday
          endOfRange = dayjs().endOf('week'); // End on Saturday
        } else if (button === 'monthly') {
          startOfRange = dayjs().startOf('month');
          endOfRange = dayjs().endOf('month');
        }

        const dateRange = [startOfRange, endOfRange];
        setNewSummaryDateRange(dateRange);
      }
    },
    [monthWeekBtn, setMonthWeekBtn, setNewSummaryDateRange],
  );

  return (
    <div className="flex justify-start items-center flex-col px-[5px] w-full gap-y-[10px]">
      <div className="flex justify-start items-center w-full  text-[#334466] text-[16px] font-[700]">
        Durations
      </div>
      <div className="flex justify-start items-center w-full gap-x-[10px]">
        <Button
          type={monthWeekBtn === 'weekly' ? 'primary' : 'default'}
          onClick={() => handleMonthWeek('weekly')}
          className="flex justify-center  w-full max-w-[100px]  text-[12px] items-center h-[40px] rounded-full  font-medium"
        >
          This Week
        </Button>
        <Button
          type={monthWeekBtn === 'monthly' ? 'primary' : 'default'}
          onClick={() => handleMonthWeek('monthly')}
          className="flex w-full justify-center max-w-[100px] text-[12px]  items-center h-[40px] rounded-full font-medium"
        >
          This Month
        </Button>
      </div>
    </div>
  );
});

export default Duration;
