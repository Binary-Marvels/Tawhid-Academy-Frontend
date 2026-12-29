import { Image } from 'antd';
import React, { Dispatch, useEffect, useState } from 'react';
import moment from 'moment-timezone';
import dayjs from 'dayjs';
import { useQuery } from 'react-query';
import { useStore } from '../../../../../store/store';
import { getUserMe } from '../../../../../services/viewProfile';

function CustomDate({
  rowIndex,
  row,
  setCustomRepetitionDate,
  form,
  userTz,
}: {
  rowIndex: number;
  row: any;
  setCustomRepetitionDate: Dispatch<any>;
  form: any;
  userTz?: string | undefined;
}) {
  const setRows = useStore((state: any) => state.setRows);
  const rows = useStore((state: any) => state.rows);
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const [initialDate, setInitialDate] = useState<string>('');
  const [dayOfWeek, setDayOfWeek] = useState<string>('');

  const { data: getMe } = useQuery(['getMe'], () => getUserMe());

  useEffect(() => {
    if (row.time[0] && !userTz) {
      setCustomRepetitionDate(
        moment(row.time[0].format()).tz(selectedTimezone),
      );
      setInitialDate(
        moment(row.time[0].format()).tz(selectedTimezone).format('YYYY-MM-DD'),
      );
      setDayOfWeek(
        moment(row.time[0].format()).tz(selectedTimezone).format('ddd'),
      ); // Get the day of the week

      form.setFieldsValue({
        [`date-${rowIndex}`]: dayjs(row.time[0].format())
          .tz(selectedTimezone)
          .startOf('day'),
      });
    } else if (row.time[0] && userTz) {
      const convertedStartTime = moment(row.time[0].format()).tz(userTz);
      setCustomRepetitionDate(convertedStartTime.startOf('day'));
      setRows(
        rows?.map((rowItem: any, ind: number) => {
          if (ind === +rowIndex) {
            return {
              ...rowItem,
              date: convertedStartTime.startOf('day'),
            };
          }
          return rowItem;
        }),
      );
      form.setFieldsValue({
        [`date-${rowIndex}`]: dayjs(convertedStartTime.format())
          .tz(userTz)
          .startOf('day'),
      });

      setInitialDate(moment(convertedStartTime.format()).format('YYYY-MM-DD'));
      setDayOfWeek(moment(convertedStartTime.format()).format('ddd'));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userTz, row.time[0]]);

  // Function to handle the date change
  const handleDateChange = (e: any) => {
    const selectedDateValue = e.target.value;
    if (!selectedDateValue) {
      setDayOfWeek('');
      setInitialDate('');
    } else {
      const selectedDate = new Date(e.target.value);

      const date = selectedDate.getDate();
      const month = selectedDate.getMonth();
      const year = selectedDate.getFullYear();

      // Cloning and updating the time logic
      const prevStartTime = rows[rowIndex].time[0].clone();
      const convertedDate = prevStartTime
        .startOf('day')
        .set('date', date)
        .set('month', month)
        .set('year', year);
      const convertedDateCloneForStartTime = convertedDate.clone();
      const convertedDateCloneForEndTime = convertedDate.clone();
      const getStartHours = rows[rowIndex].time[0].get('hours');
      const getStartMins = rows[rowIndex].time[0].get('minutes');
      const getEndHours = rows[rowIndex].time[1].get('hours');
      const getEndMins = rows[rowIndex].time[1].get('minutes');
      const convertedStartTime = convertedDateCloneForStartTime
        .set('hours', getStartHours)
        .set('minutes', getStartMins);
      const convertedEndTime = convertedDateCloneForEndTime
        .set('hours', getEndHours)
        .set('minutes', getEndMins);

      // Update the rows and custom repetition date
      setRows(
        rows.map((rowItem: any, ind: number) => {
          if (ind === +rowIndex) {
            return {
              ...rowItem,
              date: convertedDate,
              time: [convertedStartTime, convertedEndTime],
            };
          }
          return rowItem;
        }),
      );
      setCustomRepetitionDate(convertedDate);
      setInitialDate(convertedDate.format('YYYY-MM-DD'));
    }
  };

  const today = dayjs().format('YYYY-MM-DD');
  const minDate = getMe?.role === 'ADMIN' || getMe?.role === 'MAIN_SCHEDULER'
      ? undefined
      : today;

  return (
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
      <div className="w-full h-full mt-1 flex justify-center items-center">
        {dayOfWeek && (
          <span className="text-[13px] font-[500]">
            {dayOfWeek}
          </span>

        )}
        <input
          type="date"
          placeholder="Start Date"
          value={initialDate}
          className="!shadow-none font-[500]  text-[13px] !outline-none"
          style={{ width: '100%', border: 'none' }}
          onChange={handleDateChange}
          min={minDate}
        />
        {/* <Form.Item
          name={`date-${rowIndex}`}
          className="w-full modalDatePicker !mb-[0px]"
          rules={[
        {
          required: true,
          message: 'Select your date!',
        },
      ]}
        /> */}
        {/* <Form.Item
          name={`date-${rowIndex}`}
          className="w-full modalDatePicker !mb-[0px]"
          rules={[
            {
              required: true,
              message: 'Select your date!',
            },
          ]}
        >
          <DatePicker
            placeholder="Start Date"
            format="ddd DD-MMM-YYYY"
            className="!shadow-none !outline-none"
            style={{ width: '100%', border: 'none' }}
            // disabledDate={(current:any) => current && current < dayjs().startOf('day')}
            // disabledDate={(current) => current && current < dayjs().startOf('day')}
            disabledDate={getMe?.role === 'ADMIN' || getMe?.role === 'MAIN_SCHEDULER' ?
() => false : (current) => current && current < dayjs().startOf('day')}
            onChange={(e: any) => {
              const date = dayjs(e?.format()).get('date');
              const month = dayjs(e?.format()).get('month');
              const year = dayjs(e?.format()).get('year');
              // i am cloning it because it was changing orginal Date object
              const prevStartTime = rows[rowIndex].time[0].clone();
              const convertedDate = prevStartTime
                .startOf('day')
                .set('date', date)
                .set('month', month)
                .set('year', year);
              const convertedDateCloneForStartTime = convertedDate.clone();
              const convertedDateCloneForEndTime = convertedDate.clone();
              const getStartHours = rows[rowIndex].time[0].get('hours');
              const getStartMins = rows[rowIndex].time[0].get('minutes');
              const getEndHours = rows[rowIndex].time[1].get('hours');
              const getEndMins = rows[rowIndex].time[1].get('minutes');
              const convertedStartTime = convertedDateCloneForStartTime
                .set('hours', getStartHours)
                .set('minutes', getStartMins);
              const convertedEndTime = convertedDateCloneForEndTime
                .set('hours', getEndHours)
                .set('minutes', getEndMins);

              // console.log(
              //   'convertedEndTime---> ',
              // convertedStartTime.format('HH:MM'),
              //   convertedEndTime.format('HH:MM'),
              // );

              setRows(
                rows?.map((rowItem: any, ind: number) => {
                  if (ind === +rowIndex) {
                    // console.log("hello set------>", convertedDate);
                    // console.log("convertedStartTime==>", convertedStartTime, convertedEndTime);
                    return {
                      ...rowItem,
                      date: convertedDate,
                      time: [convertedStartTime, convertedEndTime],
                    };
                  }

                  return rowItem;
                }),
              );
              setCustomRepetitionDate(convertedDate);
            }}
          />
        </Form.Item> */}
      </div>
    </div>
  );
}

CustomDate.defaultProps = {
  userTz: false,
};

export default CustomDate;
