import {
 DatePicker, Form, Image, TimePicker,
} from 'antd';
import dayjs from 'dayjs';
import React from 'react';
import moment from 'moment-timezone';
import { EventType } from '../../CalenderEditEventModal/CalenderEditEvent.interface';
// import { convertDateAccordingToTimezones } from '../../../../utils/timezone.utils';
function EditSlotTime({
  editableEvent,
  setSelectedEditStartTime,
  setSelectedEditEndTime,
  isSummary,
}: {
  editableEvent: EventType;
  setSelectedEditStartTime: (value: any) => void;
  setSelectedEditEndTime: (value: any) => void;
  isSummary?: boolean;
}) {
  const slotTimezone = editableEvent?.extendedProps?.timezone?.split('-')[0];
  let date = null;
  let startTime = null;
  let endTime = null;

  if (isSummary) {
    if (editableEvent?.extendedProps?.slotStartTime) {
      date = moment(editableEvent?.extendedProps?.slotStartTime)
        .tz(slotTimezone)
        .startOf('day');
      startTime = moment(editableEvent?.extendedProps?.slotStartTime)
        .tz(slotTimezone)
        .format('HH:mm');
      endTime = moment(editableEvent?.extendedProps?.slotEndTime)
        .tz(slotTimezone)
        .format('HH:mm');
    }
  } else if (editableEvent?.start) {
    date = moment(editableEvent?.start).tz(slotTimezone).startOf('day');
    const startTimeT = moment(editableEvent?.start).tz(slotTimezone);
    const endTimeT = moment(editableEvent?.end).tz(slotTimezone);

    startTime = startTimeT.format('YYYY-MM-DD HH:mm:ss');
    endTime = endTimeT.format('YYYY-MM-DD HH:mm:ss');
  }

  return (
    <div className="flex justify-center items-center w-full mobile:flex-col">
      <div
        className="flex justify-center items-center w-full py-[10px] px-[20px]"
        style={{ borderBottom: '2px solid  #F5F6F7' }}
      >
        <div className="flex justify-center items-center w-[30px] h-[30px]">
          <Image
            src="/assets/icons/date.svg"
            alt="img"
            preview={false}
            width={30}
            height={30}
          />
        </div>
        <div className="w-full">
          {date && (
            <Form.Item
              name="date"
              className="w-full modalDatePicker !mb-[0px]"
              initialValue={date}
            >
              <DatePicker
                format="ddd DD-MMM-YYYY"
                disabled
                allowClear={false}
                disabledDate={(current: any) => current && current < dayjs().startOf('day')}
                placeholder="Start Date"
                className="!shadow-none !outline-none !text-[#7a88a3]"
                style={{ width: '100%', border: 'none' }}
              />
            </Form.Item>
          )}
        </div>
      </div>
      <div
        className="flex justify-center items-center py-[10px] border px-[20px] w-full"
        style={{ borderBottom: ' 2px solid  #F5F6F7' }}
      >
        <div className="flex justify-center items-center w-[30px] h-[30px]">
          <Image
            src="/assets/icons/time.svg"
            alt="img"
            preview={false}
            width={30}
            height={30}
          />
        </div>
        <Form.Item
          name="time"
          className="w-full modalDatePicker !mb-[0px]"
          // initialValue={[dayjs(startTime, 'HH:mm'), dayjs(endTime, 'HH:mm')]}
          initialValue={
            isSummary
              ? [dayjs(startTime, 'HH:mm'), dayjs(endTime, 'HH:mm')]
              : [
                  dayjs(startTime || '', {
                    format: 'h:mm a',
                  }),
                  dayjs(endTime || '', {
                    format: 'h:mm a',
                  }),
                ]
          }
        >
          <TimePicker.RangePicker
            className="!shadow-none !outline-none !text-[#7a88a3]"
            style={{ width: '100%', border: 'none' }}
            use12Hours
            disabled
            allowClear={false}
            format="h:mm a"
            minuteStep={30}
            onChange={(e: any) => {
              if (e && e[0] && e[1]) {
                setSelectedEditStartTime(e[0].$d);
                setSelectedEditEndTime(e[1].$d);
              }
            }}
          />
        </Form.Item>
      </div>
    </div>
  );
}

EditSlotTime.defaultProps = {
  isSummary: false,
};

export default EditSlotTime;
