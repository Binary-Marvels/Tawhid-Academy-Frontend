/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
import React from 'react';
import { Button } from 'antd';
import { useQuery } from 'react-query';
import dayjs from 'dayjs';
import Archive from './Archive/Archive';
import Duration from './Duration/Duration';
import DateFilter from './DateFilter/DateFilter';
import TimeFilter from './TimeFilter/TimeFilter';
import TeacherOrStudent from './TeacherOrStudent/TeacherOrStudent';
import Slots from './Slots/Slots';
import Status from './Status/Status';
import { useStore } from '../../../../store/store';
import { getUserMe } from '../../../../services/viewProfile';
import { createUtcStringFromDateAndTime } from '../../../../utils/timezone.utils';

function SummaryFil({
  selectedTeachers,
  setSelectedTeachers,
  handleCancel,
}: { selectedTeachers: any, setSelectedTeachers: any, handleCancel: any }) {
  const setAllFilterSummary = useStore(
    (state: any) => state.setAllFilterSummary,
  );
  const multipleTimeRows = useStore((state: any) => state.multipleTimeRows);
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const selectedStudent = useStore((state: any) => state.selectedStudent);
  const selectedAgent = useStore((state: any) => state.selectedAgent);
  const setSlotTypes = useStore((state: any) => state.setSlotTypes);
  const isWorkingHours = useStore((state: any) => state.isWorkingHours);
  const setIsWorkingHours = useStore((state: any) => state.setIsWorkingHours);
  const slotTypes = useStore((state: any) => state.slotTypes);
  const statuses = useStore((state: any) => state.statuses);
  const setStatuses = useStore((state: any) => state.setStatuses);
  // const setMtrToServer = useStore((state: any) => state.setMtrToServer);
  const setMultipleTimeRows = useStore(
    (state: any) => state.setMultipleTimeRows,
  );
  const setSelectedStudent = useStore((state: any) => state.setSelectedStudent);
  const setSelectedAgent = useStore((state: any) => state.setSelectedAgent);
  const newSummaryDateRange = useStore(
    (state: any) => state.newSummaryDateRange,
  );
  const setNewSummaryDateRange = useStore(
    (state: any) => state.setNewSummaryDateRange,
  );
  const setTakeTeachersSummary = useStore(
    (state) => state.setTakeTeachersSummary,
  );
  const setSkipTeachers = useStore((state) => state.setSkipTeachers);
  const setCurrentSummaryPage = useStore(
    (state) => state.setCurrentSummaryPage,
  );
  const ignoreSummaryArcUsers = useStore(
    (state) => state.ignoreSummaryArcUsers,
  );
  const setIgnoreSummaryArcUsers = useStore(
    (state) => state.setIgnoreSummaryArcUsers,
  );

  const setMonthWeekBtn = useStore((state: any) => state.setMonthWeekBtn);
  const clearSlots = useStore((state: any) => state.clearSlots);

  const { data: getMe } = useQuery(['getMe'], () => getUserMe());

  const handleApplyFilter = () => {
    // clear all data from store
    clearSlots();
    let teachersSelected;
    if (getMe?.role === 'TEACHER') {
      teachersSelected = [getMe?.id];
    } else {
      teachersSelected = selectedTeachers;
    }
    setAllFilterSummary({
      teacher: teachersSelected,
      multipleTime: multipleTimeRows.map((t: any) => ({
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
      students: selectedStudent,
      agents: selectedAgent,
      isWorkingHours,
      slotTypes,
      statuses,
      summaryDateRange: newSummaryDateRange,
      ignoreArchivedUsers: ignoreSummaryArcUsers,
    });
    setTakeTeachersSummary(5);
    setSkipTeachers(0);
    setCurrentSummaryPage(1);
    handleCancel();
  };

  const handleClearAllFilter = () => {
    setSlotTypes([]);
    setStatuses([]);
    setSelectedStudent([]);
    setSelectedAgent([]);
    setMultipleTimeRows([
      {
        day: undefined,
        time: [undefined],
      },
    ]);
    // setMtrToServer([]);
    setSelectedTeachers([]);
    setIsWorkingHours(false);
    setNewSummaryDateRange(null);
    setIgnoreSummaryArcUsers(true);
    setMonthWeekBtn(null);
  };

  const handleClearAllFilterAndApply = () => {
    setSlotTypes([]);
    setStatuses([]);
    setSelectedStudent([]);
    setSelectedAgent([]);
    setMultipleTimeRows([
      {
        day: undefined,
        time: [undefined],
      },
    ]);
    setSelectedTeachers([]);
    setIsWorkingHours(false);
    setNewSummaryDateRange(null);
    setIgnoreSummaryArcUsers(true);
    setMonthWeekBtn(null);
    setAllFilterSummary({});
    setTakeTeachersSummary(5);
    setSkipTeachers(0);
    setCurrentSummaryPage(1);
    handleCancel();
  };

  return (
    <div className="flex justify-center items-center flex-col w-full">
      <div style={{ borderBottom: '2px solid  #E4E7F0' }} className="flex justify-center items-center w-full">
        <div className="flex justify-start items-center text-[#334466]  text-[24px]  font-[500] w-full">
          Filters
        </div>
        <div className="flex justify-end items-center w-full gap-x-[10px]  ">
          <div
            onClick={handleClearAllFilter}
            className=" cursor-pointer
          text-[16px]  font-[400]  text-[#0000004b]  hover:underline"
          >
            clear
          </div>
          <div
            onClick={handleClearAllFilterAndApply}
            className=" cursor-pointer
          text-[16px]  font-[400]  text-[#0000004b]   hover:underline"
          >
            clear & apply
          </div>
        </div>

      </div>
      <div className="flex justify-start flex-col items-center gap-y-[12px] w-full py-[10px] ">
        <Archive />
        <Duration />
        <DateFilter />
        <TimeFilter />
        <TeacherOrStudent
          selectedTeachers={selectedTeachers}
          setSelectedTeachers={setSelectedTeachers}
        />
        <Slots />
        <Status />
      </div>
      <div style={{ borderTop: '2px solid  #E4E7F0' }} className="flex justify-end items-start h-full w-full pt-[10px]  ">
        <Button type="primary" onClick={handleApplyFilter}>
          Apply
        </Button>
      </div>
    </div>
  );
}

export default SummaryFil;
