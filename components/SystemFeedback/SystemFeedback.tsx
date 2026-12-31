/* eslint-disable react/react-in-jsx-scope */
import { DatePicker } from 'antd';
import { useState } from 'react';
import SystemFeedbackList from './SystemFeedbackList';
import StudentSelect from './StudentSelect';

const { RangePicker } = DatePicker;

function SystemFeedback() {
  const [studentId, setStudentId] = useState<number | null | undefined>();
  const [startDate, setStartDate] = useState<string | undefined>();
  const [endDate, setEndDate] = useState<string | undefined>();

  const handleDateChange = (dates: any | null) => {
    if (dates) {
      setStartDate(dates[0]);
      setEndDate(dates[1]);
    } else {
      setStartDate(undefined);
      setEndDate(undefined);
    }
  };

  return (
    <>
      <div className="flex justify-between items-center border-[1px] border-t-[0px] border-x-[0px] border-solid border-[#E5E5EA] min-h-[72px] px-3 tablet:flex-col tablet:items-start tablet:gap-2 tablet:py-2">
        <h1 className="text-[15px] font-bold leading-[25px] text-[#F1AB16]">System Feedback</h1>
        <div className="flex gap-2 tablet:w-full tablet:flex-wrap">
          <RangePicker
            className="customSelect w-full max-w-[250px] p-[10px] h-[30px] bg-white rounded-[10px] border-solid border-[1px] border-[#8E8E93]"
            onChange={handleDateChange}
          />
          <StudentSelect studentId={studentId} setStudentId={setStudentId} />
        </div>
      </div>
      <SystemFeedbackList studentId={studentId} startDate={startDate} endDate={endDate} />
    </>
  );
}

export default SystemFeedback;
