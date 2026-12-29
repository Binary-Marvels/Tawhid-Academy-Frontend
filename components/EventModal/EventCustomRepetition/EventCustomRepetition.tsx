/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable react/require-default-props */
import {
  DatePicker, Form, Image, TimePicker,
} from 'antd';
import dayjs from 'dayjs';
import React, { useEffect, useState } from 'react';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { FormInstance } from 'antd/lib';
import { useQuery } from 'react-query';
import { customRepeatOption } from '../../../utils/calenderDropdownOptions.utils';
import EventCustomComponentslot from './EventCustomComponentslot/EventCustomComponentslot';
import EventSharedSelecter from '../EventSharedSelecter/EventSharedSelecter';
import { useStore } from '../../../store/store';
import { getUserMe } from '../../../services/viewProfile';

dayjs.extend(customParseFormat);

function EventCustomRepetition({
  repetitionValue,
  rows,
  setSelectedStartDate,
  setSelectedEndDate,
  teacherId,
  form,
  slotTypeValue,
  selectedStudent,
  roles,
  setDate,
  userTz,
}: {
  roles: any;
  setDate?: any;
  selectedStudent: any;
  rows: { time: string; date: string }[];
  repetitionValue: string | null;
  setSelectedStartDate: (time: string) => void;
  setSelectedEndDate: (time: string) => void;
  teacherId: number | undefined;
  form: FormInstance<any>;
  slotTypeValue?: string | null;
  userTz?: string | undefined;
}) {
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);

  const [customRepetitionValue, setCustomRepetitionValue] = useState<
    string | any
  >('');

  const [StartTime, setStartTime] = useState();

  const { data: getMe } = useQuery(['getMe'], () => getUserMe());

  const handleTimeOk = (item: any) => {
    const value: any = item;

    const selectedTime: any = value && dayjs(value[0]);

    const getSelectedMinutes = selectedTime.minute();
    let newMinutes;
    if (getSelectedMinutes !== 30) {
      newMinutes = 0;
    }

    const startDateTime: any = selectedTime
      && (newMinutes === 0
        ? selectedTime.minute(0)
        : selectedTime);
    const endTimeOrg: any = value && dayjs(value[1]);
    const endDateTime: any = startDateTime
      .add(30, 'minute');
    setStartTime(startDateTime);
    if (!(value[0] && value[1])) {
      form.setFieldValue('time', [startDateTime, endDateTime]);
      setSelectedStartDate(startDateTime.format('YYYY-MM-DD HH:mm:ss'));
      setSelectedEndDate(endDateTime.format('YYYY-MM-DD HH:mm:ss'));
    } else if (dayjs(StartTime).isSame(startDateTime)) {
      form.setFieldValue('time', [startDateTime, endTimeOrg]);
      setSelectedStartDate(startDateTime.format('YYYY-MM-DD HH:mm:ss'));
      setSelectedEndDate(endTimeOrg.format('YYYY-MM-DD HH:mm:ss'));
    } else {
      form.setFieldValue('time', [startDateTime, endDateTime]);
      setSelectedStartDate(startDateTime.format('YYYY-MM-DD HH:mm:ss'));
      setSelectedEndDate(endDateTime.format('YYYY-MM-DD HH:mm:ss'));
    }
  };

  const handleCustomRepetitionValue = (value: any) => {
    setCustomRepetitionValue(value);
  };

  useEffect(() => {
    if (repetitionValue !== 'Custom') {
      const time = form?.getFieldValue('time');
      const date = form?.getFieldValue('date');
      if (userTz && time) {
        const startTimeHours = +time[0]?.format().split('T')[1].split(':')[0];
        const startTimeMins = +time[0]?.format().split('T')[1].split(':')[1];
        const endTimeHours = +time[1]?.format().split('T')[1].split(':')[0];
        const endTimeMins = +time[1]?.format().split('T')[1].split(':')[1];
        const prevStartTime = date?.clone();
        const prevEndTime = date?.clone();
        prevStartTime?.add('hour', startTimeHours).add('minute', startTimeMins);
        prevEndTime?.add('hour', endTimeHours).add('minute', endTimeMins);
        const convertedDate = date?.clone();
        convertedDate?.tz(userTz)?.startOf('day');

        form.setFieldsValue({
          date: date && dayjs(date?.format())?.tz(userTz)?.startOf('day'),
          time: [prevStartTime?.tz(userTz), prevEndTime?.tz(userTz)],
        });
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userTz, repetitionValue]);

  return (
    <div className="w-full">
      {repetitionValue !== 'Custom' ? (
        <div className="flex justify-center items-center w-full mobile:flex-col">
          <div
            className="flex justify-center items-center w-full py-[10px] px-[20px]"
            style={{ borderBottom: ' 2px solid  #F5F6F7' }}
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
              <Form.Item
                name="date"
                className="w-full modalDatePicker !mb-[0px]"
                rules={[{ required: true, message: 'Select your date!' }]}
              >
                <DatePicker
                  disabledDate={getMe?.role === 'ADMIN' || getMe?.role === 'MAIN_SCHEDULER' ? () => false : (current) => current && current < dayjs().startOf('day')}
                  placeholder="Start Date"
                  format="ddd DD-MMM-YYYY"
                  className="!shadow-none !outline-none"
                  style={{ width: '100%', border: 'none' }}
                  onChange={(e: any) => {
                    const commingDate = e?.clone();
                    const changeValue = dayjs(e?.format());
                    const getDate = changeValue?.get('date');
                    const getMonth = changeValue?.get('month');
                    const getYear = changeValue?.get('year');

                    const convertingCommingDate = dayjs(commingDate?.format())
                      ?.tz(userTz || selectedTimezone)
                      .startOf('day')
                      .set('date', getDate)
                      .set('month', getMonth)
                      .set('year', getYear);
                    form.setFieldsValue({ date: convertingCommingDate });
                    setDate(convertingCommingDate);
                  }}
                />
              </Form.Item>
            </div>
          </div>
          <div
            className="flex justify-center items-center py-[10px] border px-[20px] w-full"
            style={{ borderBottom: '2px solid  #F5F6F7' }}
          >
            <div className="flex justify-center items-center w-[30px] h-[30px] rounded-full overflow-hidden">
              <Image
                src="/assets/icons/time.svg"
                alt="img"
                preview={false}
                rev={undefined}
                width={30}
                height={30}
              />
            </div>
            <Form.Item
              name="time"
              className="w-full modalDatePicker !mb-[0px]"
              rules={[{ required: true, message: 'Select your time!' }]}
            >
              <TimePicker.RangePicker
                className="!shadow-none !outline-none"
                style={{ width: '100%', border: 'none' }}
                use12Hours
                format="h:mm a"
                minuteStep={30}
                showNow={false}
                allowClear
                onOk={(value) => {
                  handleTimeOk(value);
                  form.validateFields(['time']);
                }}
              />
            </Form.Item>
          </div>
        </div>
      ) : (
        <div className="flex flex-col justify-center items-center w-full mobile:flex-col">
          <div
            className="flex justify-center items-center w-full py-[10px] px-[20px]"
            style={{ borderBottom: ' 2px solid  #F5F6F7' }}
          >
            <div className="flex justify-center items-center w-[30px] h-[30px]">
              <Image
                src="/assets/icons/repeat.svg"
                alt="img"
                preview={false}
                width={30}
                height={30}
              />
            </div>
            <div className="w-full">
              <EventSharedSelecter
                options={customRepeatOption}
                onChange={handleCustomRepetitionValue}
                require
                disabled={false}
                name="customRepeat"
                placeholder="Repeat"
              />
            </div>
          </div>
          {rows?.map((row: any, rowIndex: number) => (
            <EventCustomComponentslot
              selectedStudent={selectedStudent}
              roles={roles}
              row={row}
              rowIndex={rowIndex}
              customRepetitionValue={customRepetitionValue}
              slotTypeValue={slotTypeValue}
              rows={rows}
              form={form}
              teacherId={teacherId}
              userTz={userTz && userTz?.split('-')[0]}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default EventCustomRepetition;
