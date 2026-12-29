import { Image } from 'antd';
import React, { useEffect } from 'react';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import { useQuery } from 'react-query';
import { getUserMe } from '../../../services/viewProfile';
import { slotType } from '../../../utils/calenderDropdownOptions.utils';
import EventSharedSelecter from '../EventSharedSelecter/EventSharedSelecter';

dayjs.extend(utc);
dayjs.extend(timezone);

function EventAddSlot({
  slotHandler,
  setSlotTypeValue,
  setCourseHandle,
}: {
  slotHandler: (value: string) => void;
  setSlotTypeValue?: any;
  setCourseHandle: (value: boolean) => void;
}) {
  const { data: getMe } = useQuery(['getMe'], () => getUserMe());

  const filterAgentArray = slotType.filter((item: any) => {
    if (getMe?.role === 'AGENT') {
      return (
        item.value === 'REGULAR'
        || item.value === 'DEMO'
        || item.value === 'COVER_UP'
      );
    }
    return item.value !== 'FREE';
  });

  useEffect(() => {
    setSlotTypeValue('REGULAR');
    setCourseHandle(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div
      className="flex justify-center items-center w-full py-[10px] px-[20px]"
      style={{
        borderBottom: '2px solid  #F5F6F7',
        borderTop: '2px solid  #F5F6F7',
      }}
    >
      <div className="flex justify-center items-center w-[30px] h-[30px]">
        <Image
          src="/assets/icons/slot.svg"
          alt="img"
          preview={false}
          width={30}
          height={30}
        />
      </div>
      <div className="w-full">
        <EventSharedSelecter
          options={filterAgentArray}
          onChange={slotHandler}
          disabled={false}
          require
          name="slotType"
          placeholder="Slot Type"
          defaultValue="REGULAR"
        />
      </div>
    </div>
  );
}

EventAddSlot.defaultProps = {
  setSlotTypeValue: () => { },
};

export default EventAddSlot;
