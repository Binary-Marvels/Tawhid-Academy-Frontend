/* eslint-disable no-dupe-else-if */
import { Form, Image, Select } from 'antd';
import React from 'react';
import { useQuery } from 'react-query';
import { EventType } from '../../CalenderEditEventModal/CalenderEditEvent.interface';
import { UpdateslotType } from '../../../../utils/calenderDropdownOptions.utils';
import { getUserMe } from '../../../../services/viewProfile';

function EditSlotType({
  editableEvent,
  slotHandler,
}: {
  editableEvent: EventType;
  slotHandler: (value: string) => void;
}) {
  const { data: getMe } = useQuery(['getMe'], () => getUserMe());

  const filteredSlotType = UpdateslotType.filter((option) => {
    if (
      editableEvent?.extendedProps?.slotType === 'REGULAR'
      || editableEvent?.extendedProps?.slotType === 'DEMO'
    ) {
      return (
        option.value === 'REGULAR'
        || option.value === 'STUDENT_ON_LEAVE'
        || option.value === 'TEACHER_ON_LEAVE'
      );
      // eslint-disable-next-line no-else-return
    } else if (editableEvent?.extendedProps?.slotType === 'COVER_UP') {
      return (
        option.value === 'COVER_UP'
        || option.value === 'STUDENT_ON_LEAVE'
        || option.value === 'TEACHER_ON_LEAVE'
      );
    } else if (editableEvent?.extendedProps?.slotType === 'DEMO') {
      return (
        option.value === 'DEMO'
        || option.value === 'STUDENT_ON_LEAVE'
        || option.value === 'TEACHER_ON_LEAVE'
      );
    } else if (editableEvent?.extendedProps?.slotType === 'STUDENT_ON_LEAVE') {
      return (
        option.value === 'STUDENT_ON_LEAVE'
      );
    } else if (editableEvent?.extendedProps?.slotType === 'TEACHER_ON_LEAVE') {
      return (
        option.value === 'TEACHER_ON_LEAVE'
      );
    } else {
      return null;
    }
  });

  return (
    <div className="flex justify-center items-center w-full mobile:flex-col">
      <div
        className="flex justify-center items-center w-full py-[10px] mt-[10px] border px-[20px]"
        style={{
          borderBottom: ' 2px solid  #F5F6F7',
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
          <Form.Item
            name="slotType"
            className="w-full customSelecter !mb-[0px] "
            initialValue={editableEvent?.extendedProps?.slotType}
          >
            <Select
              placeholder="Slot Type"
              className="!shadow-none !outline-none"
              style={{ width: '100%', height: '40px', padding: '0px' }}
              options={filteredSlotType}
              onChange={slotHandler}
              disabled={
                !(
                  getMe?.role === 'ADMIN' || getMe?.role === 'MAIN_SCHEDULER' || getMe?.role === 'SCHEDULER' || getMe?.role === 'AGENT' || getMe?.role === 'HR'
                )
                || editableEvent?.extendedProps?.slotType === 'STUDENT_ON_LEAVE'
                || editableEvent?.extendedProps?.slotType === 'TEACHER_ON_LEAVE'
                || editableEvent?.extendedProps?.slotType === 'LEAVE'
                || editableEvent?.extendedProps?.slotType === 'BREAK'
              }
            />
          </Form.Item>
        </div>
      </div>
    </div>
  );
}

export default EditSlotType;
