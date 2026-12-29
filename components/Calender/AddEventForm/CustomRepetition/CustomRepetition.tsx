/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/require-default-props */
/* eslint-disable no-nested-ternary */
import {
 DatePicker, Form, Image, TimePicker,
} from 'antd';
import dayjs from 'dayjs';
import React, { MutableRefObject, useEffect, useState } from 'react';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import { FormInstance } from 'antd/lib';
import moment from 'moment-timezone';
import { useQuery } from 'react-query';
import SharedSelector from '../SharedSelecter/SharedSelecter';
import { customRepeatOption } from '../../../../utils/calenderDropdownOptions.utils';
import { EventType } from '../../CalenderEditEventModal/CalenderEditEvent.interface';
import CustomComponentslot from './CustomComponentslot/CustomComponentslot';
import { useStore } from '../../../../store/store';
import { getUserMe } from '../../../../services/viewProfile';

dayjs.extend(customParseFormat);

function CustomRepetition({
  calendarRef,
  repetitionValue,
  selectedEventDate,
  setSelectedStartDate,
  setSelectedEndDate,
  teacherId,
  form,
  isSummary,
  editableEvent,
  slotTypeValue,
  selectedStudent,
  roles,
  userTz,
  typeStatus,
  setSelectedEventDate,
  coverupDemo,
}: {
  roles: any;
  selectedStudent: any;
  calendarRef: MutableRefObject<any> | undefined;
  repetitionValue: string | null;
  selectedEventDate: string | any;
  setSelectedStartDate: (time: string) => void;
  setSelectedEndDate: (time: string) => void;
  teacherId: number | undefined;
  form: FormInstance<any>;
  isSummary?: boolean;
  editableEvent?: EventType | null;
  slotTypeValue?: string | null;
  typeStatus?: any | null;
  userTz: string | undefined;
  setSelectedEventDate?: (value: any) => void;
  coverupDemo?: boolean;
}) {
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const rows = useStore((state: any) => state.rows);
  const setRows = useStore((state: any) => state.setRows);
  const selectedUserCalendar = useStore((state: any) => state.selectedUserCalendar);
  const nextSlotsData = useStore((state: any) => state.nextSlotsData);

  const [timeChanged, setTimeChanged] = useState(false);
  const [customRepetitionValue, setCustomRepetitionValue] = useState<string | any>('Weekly');
  const [StartTime, setStartTime] = useState();
  const viewCalendar = calendarRef?.current?.calendar?.currentData?.currentViewType;

  // converting initialDateValue for modal in dayjs
  let date: any = null;
  let startTime: any = null;
  let endTime: any = null;

  if (isSummary) {
    // running for first time in summary
    if (editableEvent?.extendedProps?.slotStartTime && !selectedEventDate?.timeChange) {
      date = moment(editableEvent?.extendedProps?.slotStartTime)
        .tz(selectedTimezone)
        .startOf('day');
      startTime = moment(editableEvent?.extendedProps?.slotStartTime)
        .tz(selectedTimezone)
        .format('HH:mm');
      endTime = moment(editableEvent?.extendedProps?.slotEndTime)
        .tz(selectedTimezone)
        .format('HH:mm');
    } else {
      date = moment(selectedEventDate?.date).tz(selectedTimezone).startOf('day');
      startTime = moment(selectedEventDate?.startTime).tz(selectedTimezone).format('HH:mm');
      endTime = moment(selectedEventDate?.endTime).tz(selectedTimezone).format('HH:mm');
    }
  } else if (selectedEventDate?.date && !coverupDemo) {
    date = moment(selectedEventDate?.date).tz(selectedTimezone)?.startOf('day');
  } else if (selectedEventDate?.date && coverupDemo) {
    date = moment(selectedEventDate?.date)
      ?.tz(userTz || selectedTimezone)
      ?.startOf('day');
  }

  if (typeStatus && userTz) {
    date = moment(editableEvent?.extendedProps?.addDate).tz(userTz).startOf('day');
    startTime = moment(editableEvent?.extendedProps?.slotStartTime).tz(userTz).format('HH:mm');
    endTime = moment(editableEvent?.extendedProps?.slotEndTime).tz(userTz).format('HH:mm');
  }
  // start and endTime for student on leave and teacher on leave

  const endTimeOnLeave = userTz && editableEvent?.extendedProps?.slotEndTime
      ? moment(editableEvent?.extendedProps?.slotEndTime).tz(userTz)
      : null;
  const startTimeOnLeave = userTz && editableEvent?.extendedProps?.slotStartTime
      ? moment(editableEvent?.extendedProps?.slotStartTime).tz(userTz)
      : null;

  // Converting selectedEventDate?.dateStr to a moment object
  const eventTime: any = selectedEventDate?.dateStr
    ? moment(selectedEventDate.dateStr).tz(selectedTimezone)
    : null;

  // Calculate time 30 minutes into the future
  const futureTime = eventTime ? eventTime.clone().add(30, 'minutes') : null;

  // Format the times
  const formattedEventTime = eventTime
    ? eventTime.format('YYYY-MM-DD HH:mm:ss')
    : startTimeOnLeave?.format('YYYY-MM-DD HH:mm:ss');

  const formattedFutureTime = futureTime
    ? futureTime.format('YYYY-MM-DD HH:mm:ss')
    : endTimeOnLeave?.format('YYYY-MM-DD HH:mm:ss');

  // Initially set the current slot time and future slot time
  useEffect(() => {
    if (viewCalendar === 'timeGridWeek' || viewCalendar === 'timeGridDay') {
      if (!isSummary && !userTz) {
        setSelectedStartDate(formattedEventTime);
        if (setSelectedEndDate) {
          setSelectedEndDate(formattedFutureTime);
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [formattedEventTime, formattedFutureTime, viewCalendar]);

  const getDateDetail = ({
    tzConvertedDate,
    normalDate,
  }: {
    tzConvertedDate: any;
    normalDate: any;
  }) => {
    const dMinutes = tzConvertedDate?.get('minutes');
    const dHours = tzConvertedDate?.get('hours');
    return normalDate
      ?.set('hours', dHours)
      ?.set('minutes', dMinutes)
      ?.format('YYYY-MM-DD HH:mm:ss');
  };

  // eslint-disable-next-line consistent-return
  const calculateInitialValues = () => {
    if (typeStatus && userTz) {
      const st = moment(startTimeOnLeave).tz(userTz);
      const stDate = getDateDetail({
        tzConvertedDate: st,
        normalDate: startTimeOnLeave,
      });

      const et = moment(endTimeOnLeave).tz(userTz);
      const etDate = getDateDetail({
        tzConvertedDate: et,
        normalDate: endTimeOnLeave,
      });

      setSelectedStartDate(stDate);
      if (setSelectedEndDate) {
        setSelectedEndDate(etDate);
      }
      if (setSelectedEventDate) {
        setSelectedEventDate({
          date: st.format(),
          dateStr: st.format(), // start time of slot
          timeChange: true,
          ...(coverupDemo
            ? {
                coverDemo_startTime: st.format(),
                coverDemo_endTime: et.format(),
              }
            : {}),
        });
      }

      form.setFieldsValue({ date: dayjs(st).tz(userTz, true) });

      return [
        dayjs(stDate || '', {
          format: 'h:mm a',
        }),
        dayjs(etDate || '', {
          format: 'h:mm a',
        }),
      ];
    }

    if (isSummary && userTz) {
      const st = moment(selectedEventDate?.startTime).tz(userTz);

      const stDate = getDateDetail({
        tzConvertedDate: st,
        normalDate: moment(selectedEventDate?.startTime).tz(selectedTimezone),
      });
      const et = moment(selectedEventDate?.endTime).tz(userTz);
      const etDate = getDateDetail({
        tzConvertedDate: et,
        normalDate: moment(selectedEventDate?.endTime).tz(selectedTimezone),
      });

      const eventDate = moment(selectedEventDate?.startTime).tz(userTz).startOf('day');

      // const st = moment(editableEvent?.extendedProps?.slotStartTime).tz(userTz);
      // const stDate = getDateDetail({
      //   tzConvertedDate: st,
      //   normalDate: moment(editableEvent?.extendedProps?.slotStartTime).tz(
      //     selectedTimezone,
      //   ),
      // });
      // const et = moment(editableEvent?.extendedProps?.slotEndTime).tz(userTz);
      // const etDate = getDateDetail({
      //   tzConvertedDate: et,
      //   normalDate: moment(editableEvent?.extendedProps?.slotEndTime).tz(
      //     selectedTimezone,
      //   ),
      // });

      // const eventDate = moment(
      //   moment(editableEvent?.extendedProps?.slotStartTime)
      //     .tz(selectedTimezone)
      //     .startOf('day'),
      // );

      if (setSelectedEventDate) {
        setSelectedEventDate({
          date: eventDate.format(),
          dateStr: eventDate.format(),
          timeChange: true,
          startTime: st.format(),
          endTime: et.format(),
        });
      }
      form.setFieldsValue({ date: dayjs(st).tz(userTz, true) });

      setSelectedStartDate(stDate);
      if (setSelectedEndDate) {
        setSelectedEndDate(etDate);
      }

      return [
        dayjs(stDate || '', {
          format: 'h:mm a',
        }),
        dayjs(etDate || '', {
          format: 'h:mm a',
        }),
      ];
    }

    if ((viewCalendar === 'timeGridDay' || viewCalendar === 'timeGridWeek') && userTz) {
      const eventTimeNew: any = selectedEventDate?.dateStr
        ? moment(selectedEventDate.dateStr).tz(userTz)
        : null;

      // Calculate time 30 minutes into the future
      const futureTimeNew = eventTimeNew ? eventTimeNew.clone().add(30, 'minutes') : null;

      // Format the times
      const formattedEventTimeNew = eventTimeNew ? eventTimeNew.format('YYYY-MM-DD HH:mm:ss') : '';
      const formattedFutureTimeNew = futureTimeNew
        ? futureTimeNew.format('YYYY-MM-DD HH:mm:ss')
        : '';

      setSelectedStartDate(formattedEventTimeNew);
      if (setSelectedEndDate) {
        setSelectedEndDate(formattedFutureTimeNew);
      }

      const st = moment(eventTimeNew).tz(userTz);
      const stDate = getDateDetail({
        tzConvertedDate: st,
        normalDate: eventTimeNew,
      });

      const et = moment(futureTimeNew).tz(userTz);
      const etDate = getDateDetail({
        tzConvertedDate: et,
        normalDate: futureTimeNew,
      });

      if (setSelectedEventDate) {
        setSelectedEventDate({
          date: eventTimeNew,
          dateStr: eventTimeNew?.format(), // start time of slot
          timeChange: true,
        });
      }

      // form.setFieldsValue({ date: dayjs(eventTimeNew).tz(userTz, true) });
      form.setFieldsValue({ date: dayjs(eventTimeNew?.format('YYYY-MM-DD')) });
      return [
        dayjs(stDate || '', {
          format: 'h:mm a',
        }),
        dayjs(etDate || '', {
          format: 'h:mm a',
        }),
      ];
    }

    return []; // Default case
  };

  useEffect(() => {
    if (typeStatus) {
      if (userTz) {
        const timeValues = calculateInitialValues();
        form.setFieldsValue({ time: timeValues });
      }
    }
    let timeout: any; // Declare timeout variable

    if (userTz) {
      const timeValues = calculateInitialValues();
      form.setFieldsValue({ time: timeValues });

      // Trigger animation
      setTimeChanged(true); // Initially hide the tick gif

      // Show tick gif after 2 seconds
      timeout = setTimeout(() => {
        setTimeChanged(false);
      }, 3000);
    }

    // Return cleanup function
    return () => {
      if (timeout) clearTimeout(timeout); // Clear timeout if exists
    };

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userTz, form]);

  const handleTimeOk = (item: any) => {
    let value: any = item;
    if (viewCalendar !== 'timeGridWeek' && viewCalendar !== 'timeGridDay') {
      const getDate = dayjs(selectedEventDate?.date).tz(selectedTimezone).date();
      const getMonth = dayjs(selectedEventDate?.date).tz(selectedTimezone).month();
      const getYear = dayjs(selectedEventDate?.date).tz(selectedTimezone).year();

      const timeOne = dayjs(value[0])
        .set('date', getDate)
        .set('month', getMonth)
        .set('year', getYear);
      let timeTwo = null;
      if (item[1] !== null) {
        timeTwo = dayjs(value[1]).set('date', getDate).set('month', getMonth).set('year', getYear);
      }
      value = [timeOne, timeTwo];
    }

    const selectedTime: any = value && dayjs(value[0]);

    const getSelectedMinutes = selectedTime.minute();
    let newMinutes;
    if (getSelectedMinutes !== 30) {
      newMinutes = 0;
    }
    // eslint-disable-next-line max-len
    const startDateTime: any = selectedTime && (newMinutes === 0 ? selectedTime.minute(0) : selectedTime);
    const endTimeOrg: any = value && dayjs(value[1]);
    const endDateTime: any = startDateTime.add(30, 'minute');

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
    if (
      isSummary
      && editableEvent?.extendedProps?.slotStartTime
      && editableEvent?.extendedProps?.slotEndTime
      && !userTz
    ) {
      const convertedSlotStartTime = moment(editableEvent?.extendedProps?.slotStartTime)
        .tz(selectedTimezone)
        .format('YYYY-MM-DD HH:mm:ss');
      const convertedSlotEndTime = moment(editableEvent?.extendedProps?.slotEndTime)
        .tz(selectedTimezone)
        .format('YYYY-MM-DD HH:mm:ss');
      setSelectedStartDate(convertedSlotStartTime);
      setSelectedEndDate(convertedSlotEndTime);
      const eventDate = moment(editableEvent?.extendedProps?.slotStartTime)
        .tz(selectedTimezone)
        .startOf('day');

      if (setSelectedEventDate) {
        setSelectedEventDate({
          date: eventDate.format(),
          dateStr: eventDate.format(),
          startTime: moment(editableEvent?.extendedProps?.slotStartTime)
            .tz(selectedTimezone)
            .format(),
          endTime: moment(editableEvent?.extendedProps?.slotEndTime).tz(selectedTimezone).format(),
        });
      }
    }

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (nextSlotsData?.dates?.length) {
      const formattedRows = nextSlotsData?.dates?.map((nextDate: any) => ({
        date: moment(nextDate?.addDate)
          ?.tz(nextSlotsData?.timezone || selectedTimezone)
          ?.startOf('day'),
        time: [
          moment(nextDate?.addTimeStart)?.tz(nextSlotsData?.timezone || selectedTimezone),
          moment(nextDate?.addTimeEnd)?.tz(nextSlotsData?.timezone || selectedTimezone),
        ],
        users: nextSlotsData?.teachers[0]?.id,
      }));

      setRows(formattedRows);
    }
  }, [nextSlotsData, userTz, selectedTimezone]);

  useEffect(() => {
    if (repetitionValue === 'Custom' && !userTz && !rows[0]?.date) {
      const formattedDate = moment(selectedEventDate?.dateStr).tz(selectedTimezone).startOf('day');
      const addRowTime = [eventTime, futureTime];
      setRows([
        {
          time: addRowTime,
          date: formattedDate,
          users: selectedUserCalendar?.id,
        },
      ]);
    } else if (repetitionValue === 'Custom' && userTz && !rows[0]?.date) {
      const formattedDate = moment(selectedEventDate?.dateStr).tz(userTz).startOf('day');
      const addRowTime = [eventTime, futureTime];
      setRows([
        {
          time: addRowTime,
          date: formattedDate,
          users: selectedUserCalendar?.id,
        },
      ]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rows, eventTime, futureTime, selectedEventDate, repetitionValue, selectedTimezone, userTz]);

  const { data: getMe } = useQuery(['getMe'], () => getUserMe());

  useEffect(() => {
    if (!isSummary && date && coverupDemo) {
      form.setFieldsValue({
        date: dayjs(date).tz(userTz, true),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isSummary, date, coverupDemo, form]);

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
                initialValue={
                  isSummary
                    ? dayjs(editableEvent?.start)
                    : !isSummary && date && !coverupDemo
                      ? dayjs(date).tz(userTz || selectedTimezone, true)
                      : undefined
                }
              >
                <DatePicker
                  disabled={typeStatus ? false : !!date || !!editableEvent?.start}
                  value={
                    isSummary
                      ? dayjs(editableEvent?.start).tz(userTz || selectedTimezone, true)
                      : !isSummary && date && !coverupDemo
                        ? dayjs(date).tz(userTz || selectedTimezone, true)
                        : undefined
                  }
                  // disabledDate={(current: any) => current && current < dayjs().startOf('day')}
                  disabledDate={
                    getMe?.role === 'ADMIN' || getMe?.role === 'MAIN_SCHEDULER'
                      ? () => false
                      : (current) => current && current < dayjs().startOf('day')
                  }
                  placeholder="Start Date"
                  format="ddd DD-MMM-YYYY"
                  className="!shadow-none !outline-none"
                  style={{ width: '100%', border: 'none' }}
                  onChange={(e: any) => {
                    if (coverupDemo && setSelectedEventDate) {
                      const dateOrg = e.get('date');
                      const month = e.get('month');
                      const year = e.get('year');
                      const eventTimeNew = moment()
                        .tz(userTz || selectedTimezone)
                        .set('date', dateOrg)
                        .set('month', month)
                        .set('year', year);

                      const startHours = moment(editableEvent?.extendedProps?.slotStartTime)
                        .tz(userTz || selectedTimezone)
                        .get('hours');
                      const startMins = moment(editableEvent?.extendedProps?.slotStartTime)
                        .tz(userTz || selectedTimezone)
                        .get('minutes');
                      const endHours = moment(editableEvent?.extendedProps?.slotEndTime)
                        .tz(userTz || selectedTimezone)
                        .get('hours');
                      const endMinutes = moment(editableEvent?.extendedProps?.slotEndTime)
                        .tz(userTz || selectedTimezone)
                        .get('minutes');

                      // clone for start date
                      const startTimeNew = eventTimeNew.clone();
                      startTimeNew.set('hours', startHours).set('minutes', startMins);
                      const endTimeNew = eventTimeNew.clone();
                      endTimeNew.set('hours', endHours).set('minutes', endMinutes);

                      setSelectedEventDate({
                        date: eventTimeNew.format(),
                        dateStr: eventTimeNew.format(), // start time of slot
                        timeChange: true,
                        coverDemo_startTime: startTimeNew.format(),
                        coverDemo_endTime: endTimeNew.format(),
                      });
                    }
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
              {timeChanged ? (
                <Image
                  src="/assets/images/tick.gif"
                  alt="img"
                  preview={false}
                  rev={undefined}
                  width={30}
                  height={26}
                />
              ) : (
                <Image
                  src="/assets/icons/time.svg"
                  alt="img"
                  preview={false}
                  rev={undefined}
                  width={30}
                  height={30}
                />
              )}
            </div>
            <Form.Item
              name="time"
              className="w-full modalDatePicker !mb-[0px]"
              rules={[{ required: true, message: 'Select your time!' }]}
              initialValue={
                isSummary && !userTz
                  ? [dayjs(startTime, 'HH:mm'), dayjs(endTime, 'HH:mm')]
                  : (viewCalendar === 'timeGridDay' || viewCalendar === 'timeGridWeek') && !userTz
                    ? [
                        dayjs(formattedEventTime || '', {
                          format: 'h:mm a',
                        }),
                        dayjs(formattedFutureTime || '', {
                          format: 'h:mm a',
                        }),
                      ]
                    : []
              }
            >
              <TimePicker.RangePicker
                className="!shadow-none !outline-none"
                style={{ width: '100%', border: 'none' }}
                use12Hours
                format="h:mm a"
                disabled={!!isSummary}
                minuteStep={30}
                showNow={false}
                allowClear
                onOk={(value: any) => {
                  handleTimeOk(value);
                  form.validateFields(['time']);
                }}
              />
            </Form.Item>
          </div>
        </div>
      ) : isSummary === false ? (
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
              <SharedSelector
                options={customRepeatOption}
                onChange={handleCustomRepetitionValue}
                defaultValue="Weekly"
                require
                disabled={nextSlotsData}
                name="customRepeat"
                placeholder="Repeat"
              />
            </div>
          </div>
          {rows[0]?.date
            && rows?.map((row: any, rowIndex: number) => (
              <CustomComponentslot
                selectedStudent={selectedStudent}
                roles={roles}
                row={row}
                rowIndex={rowIndex}
                customRepetitionValue={customRepetitionValue}
                slotTypeValue={slotTypeValue}
                form={form}
                teacherId={teacherId}
                userTz={userTz}
              />
            ))}
        </div>
      ) : (
        // eslint-disable-next-line react/jsx-no-useless-fragment
        <></>
      )}
    </div>
  );
}

CustomRepetition.defaultProps = {
  coverupDemo: false,
};

export default CustomRepetition;
