/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-dupe-else-if */
/* eslint-disable no-else-return */
/* eslint-disable array-callback-return */
import { Form, Image, Select } from 'antd';
import React, { useEffect, useState } from 'react';
import { useQuery } from 'react-query';
import { EventType } from '../../CalenderEditEventModal/CalenderEditEvent.interface';
import { status } from '../../../../utils/calenderDropdownOptions.utils';
import { getUserMe } from '../../../../services/viewProfile';

function EditStatus({
  form,
  editableEvent,
  slotTypeValue,
  isTodayAndBefore,
  setSlotStatusValue,
}: {
  form: any;
  slotTypeValue: string;
  editableEvent: EventType;
  isTodayAndBefore: boolean;
  setSlotStatusValue: any
}) {
  const [filteredStatus, setFilteredStatus] = useState<any>([]);
  const { data: getMe } = useQuery(['getMe'], () => getUserMe());

  // Filter status options based on the value of isPastDate
  // const filteredStatus = isTodayAndBefore
  //   ? status.filter((option) => {
  //     if (slotTypeValue === 'MEETING') {
  //       return option.value === 'COMPLETE' || option.value === 'INCOMPLETE';
  //     } else if (
  //       slotTypeValue === 'REGULAR'
  //       || slotTypeValue === 'COVER_UP'
  //       || slotTypeValue === 'DEMO'
  //     ) {
  //       return (
  //         option.value === 'COMPLETE'
  //         || option.value === 'INCOMPLETE'
  //         || option.value === 'STUDENT_NO_SHOW'
  //         || option.value === 'TEACHER_NO_SHOW'
  //       );
  //     } else if (slotTypeValue === 'INTERVIEW') {
  //       return option.value === 'COMPLETE' || option.value === 'INCOMPLETE';
  //     } else if (slotTypeValue === 'TRAINING') {
  //       return option.value === 'COMPLETE' || option.value === 'INCOMPLETE';
  //     } else if (slotTypeValue === 'INTERVIEW') {
  //       return (
  //         option.value === 'COMPLETE'
  //         || option.value === 'INCOMPLETE'
  //         || option.value === 'UNAVAILABLE'
  //       );
  //     } else {
  //       return option.value === 'SCHEDULED';
  //     }
  //   })
  //   : status.filter((option) => {
  //     if (slotTypeValue === 'BREAK' || slotTypeValue === 'LEAVE') {
  //       return option.value === 'SCHEDULED';
  //     } else if (slotTypeValue === 'MEETING'
  //       || slotTypeValue === 'TRAINING'
  //       || slotTypeValue === 'INTERVIEW') {
  //       return (option.value === 'COMPLETE' || option.value === 'INCOMPLETE');
  //     } else {
  //       return (
  //         option.value === 'SCHEDULED'
  //         || option.value === 'UNAVAILABLE'
  //         || option.value === 'TEACHER_NO_SHOW'
  //         || option.value === 'STUDENT_NO_SHOW'
  //       );
  //     }
  //   });

  useEffect(() => {
    // Filter status options based on the value of isPastDate
    const Status = isTodayAndBefore
      ? status.filter((option) => {
        if (slotTypeValue === 'MEETING') {
          return option?.value === 'COMPLETE' || option?.value === 'INCOMPLETE';
        } else if (
          slotTypeValue === 'REGULAR'
        ) {
          return (
            option?.value === 'COMPLETE'
            || option?.value === 'INCOMPLETE'
            || option?.value === 'STUDENT_NO_SHOW'
            || option?.value === 'RAMADAN_OFF'
            || option?.value === 'TEACHER_NO_SHOW'
          );
        } else if (
          slotTypeValue === 'COVER_UP'
          || slotTypeValue === 'DEMO'
        ) {
          return (
            option?.value === 'COMPLETE'
            || option?.value === 'INCOMPLETE'
            || option?.value === 'STUDENT_NO_SHOW'
            || option?.value === 'TEACHER_NO_SHOW'
          );
        } else if (slotTypeValue === 'INTERVIEW') {
          return option?.value === 'COMPLETE' || option?.value === 'INCOMPLETE';
        } else if (slotTypeValue === 'TRAINING') {
          return option?.value === 'COMPLETE' || option?.value === 'INCOMPLETE';
        } else if (slotTypeValue === 'INTERVIEW') {
          return (
            option?.value === 'COMPLETE'
            || option?.value === 'INCOMPLETE'
            || option?.value === 'UNAVAILABLE'
          );
        } else if (slotTypeValue === 'TEACHER_ON_LEAVE') {
          form.setFieldValue('status', 'TEACHER_NO_SHOW');
          return option?.value === 'TEACHER_NO_SHOW';
        } else if (slotTypeValue === 'STUDENT_ON_LEAVE') {
          form.setFieldValue('status', 'STUDENT_NO_SHOW');
          return option?.value === 'STUDENT_NO_SHOW';
        } else {
          return option?.value === 'SCHEDULED';
        }
      })
      : status.filter((option) => {
        if (slotTypeValue === 'BREAK' || slotTypeValue === 'LEAVE') {
          return option?.value === 'SCHEDULED';
        } else if (
          slotTypeValue === 'MEETING'
          || slotTypeValue === 'TRAINING'
          || slotTypeValue === 'INTERVIEW'
        ) {
          return option?.value === '' || option?.value === 'INCOMPLETE';
        } else if (slotTypeValue === 'TEACHER_ON_LEAVE') {
          form.setFieldValue('status', 'TEACHER_NO_SHOW');
          return option?.value === 'TEACHER_NO_SHOW';
        } else if (slotTypeValue === 'STUDENT_ON_LEAVE') {
          form.setFieldValue('status', 'STUDENT_NO_SHOW');
          return option?.value === 'STUDENT_NO_SHOW';
        } else {
          return (
            option?.value === 'SCHEDULED'
            || option?.value === 'UNAVAILABLE'
            || option?.value === 'TEACHER_NO_SHOW'
            || option?.value === 'RAMADAN_OFF'
            || option?.value === 'STUDENT_NO_SHOW'
          );
        }
      });
    setFilteredStatus(Status);
  }, [slotTypeValue]);
  // useEffect(() => {
  //   if (slotTypeValue === 'TEACHER_ON_LEAVE') {
  //     form.setFieldValue('status', 'TEACHER_NO_SHOW');
  //   } else if (slotTypeValue === 'STUDENT_ON_LEAVE') {
  //     form.setFieldValue('status', 'STUDENT_NO_SHOW');
  //   }
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [slotTypeValue]);

  return (
    <div className="flex justify-center items-center w-full mobile:flex-col">
      <div
        className="flex justify-center items-center py-[10px] px-[20px] border w-full"
        style={{ borderBottom: ' 2px solid  #F5F6F7' }}
      >
        <div className="flex justify-center items-center w-[30px] h-[30px]">
          <Image
            src="/assets/icons/status.svg"
            alt="img"
            preview={false}
            width={30}
            height={30}
          />
        </div>
        <Form.Item
          name="status"
          className="w-full customSelecter !mb-[0px]"
          initialValue={editableEvent?.extendedProps?.status}
        >
          <Select
            disabled={
              slotTypeValue === 'TEACHER_ON_LEAVE'
              || slotTypeValue === 'STUDENT_ON_LEAVE'
              || editableEvent?.extendedProps?.slotType === 'LEAVE'
              || editableEvent?.extendedProps?.slotType === 'BREAK'
              || getMe?.role === 'STUDENT'
              || getMe?.role === 'TEACHER'
              || (slotTypeValue !== 'MEETING' && getMe?.role === 'LMS_MANAGER')
            }
            placeholder="Status"
            className="!shadow-none !outline-none"
            style={{ width: '100%', height: '40px', padding: '0px' }}
            onChange={(e: any) => setSlotStatusValue(e)}
            options={filteredStatus}
          />
        </Form.Item>
      </div>
    </div>
  );
}

export default EditStatus;
