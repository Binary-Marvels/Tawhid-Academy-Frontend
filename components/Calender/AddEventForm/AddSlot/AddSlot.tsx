/* eslint-disable no-nested-ternary */
/* eslint-disable no-else-return */
import { Image } from 'antd';
import React from 'react';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import { useQuery } from 'react-query';
import SharedSelector from '../SharedSelecter/SharedSelecter';
import { slotType } from '../../../../utils/calenderDropdownOptions.utils';
import { getUserMe } from '../../../../services/viewProfile';
import { useStore } from '../../../../store/store';

dayjs.extend(utc);
dayjs.extend(timezone);

function AddSlot({
  slotHandler,
  slotTypeInitial,
  slotStatusInitial,
  typeStatus,
  isSummary,
}: {
  slotHandler: (value: string) => void;
  slotTypeInitial?: string;
  slotStatusInitial?: string;
  typeStatus?: boolean;
  isSummary: boolean | undefined;
}) {
  const { data: getMe } = useQuery(['getMe'], () => getUserMe());
  const selectedUserCalendar = useStore((state: any) => state.selectedUserCalendar);
  const nextSlotsData = useStore((state: any) => state.nextSlotsData);

  const filterAgentArray = slotType.filter((item: any) => {
    if (selectedUserCalendar?.myCalendar && !isSummary) {
      if (getMe?.role === 'LMS_MANAGER') {
        return item.value === 'MEETING';
      } else {
        return (
          item.value === 'BREAK'
          || item.value === 'RAMADAN_BREAK'
          || item.value === 'LEAVE'
          || item.value === 'MEETING'
          || item.value === 'INTERVIEW'
        );
      }
    } else if (getMe?.role === 'AGENT' && !typeStatus) {
      return item.value === 'REGULAR' || item.value === 'DEMO' || item.value === 'COVER_UP';
    } else if (getMe?.role === 'LMS_MANAGER') {
      return item.value === 'MEETING';
    } else if (
      slotTypeInitial === 'STUDENT_ON_LEAVE'
      || slotTypeInitial === 'TEACHER_ON_LEAVE'
      || slotStatusInitial === 'STUDENT_NO_SHOW'
      || slotStatusInitial === 'TEACHER_NO_SHOW'
    ) {
      return item.value === 'DEMO' || item.value === 'COVER_UP';
    } else {
      return item.value !== 'FREE';
    }
  });

  return (
    <div
      className="flex justify-center items-center w-full py-[10px] px-[20px]"
      style={{
        borderBottom: '2px solid  #F5F6F7',
        borderTop: '2px solid  #F5F6F7',
      }}
    >
      <div className="flex justify-center items-center w-[30px] h-[30px]">
        <Image src="/assets/icons/slot.svg" alt="img" preview={false} width={30} height={30} />
      </div>
      <div className="w-full h-full">
        <SharedSelector
          options={filterAgentArray}
          defaultValue={
           getMe?.role === 'LMS_MANAGER'
              ? 'MEETING'
              : typeStatus ? undefined : !selectedUserCalendar?.myCalendar ? 'REGULAR' : undefined
          }
          onChange={slotHandler}
          disabled={nextSlotsData}
          require
          name="slotType"
          placeholder="Slot Type"
        />
      </div>
    </div>
  );
}

AddSlot.defaultProps = {
  slotTypeInitial: '',
  slotStatusInitial: '',
  typeStatus: false,
};

export default AddSlot;
