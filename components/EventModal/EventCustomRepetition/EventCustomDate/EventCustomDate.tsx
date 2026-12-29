/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/require-default-props */
/* eslint-disable react/prop-types */
import { Image } from 'antd';
import dayjs from 'dayjs';
import React, {
 useCallback, useEffect, useMemo, useState,
} from 'react';
import moment from 'moment-timezone';
import { useQuery } from 'react-query';
import { useStore } from '../../../../store/store';
import { getUserMe } from '../../../../services/viewProfile';

const EventCustomDate = React.memo(
  ({
    rowIndex,
    row,
    setCustomRepetitionDate,
    userTz,
    form,
  }: {
    rowIndex: number;
    row: any;
    setCustomRepetitionDate: any;
    userTz?: any;
    form: any;
  }) => {
    const selectedTimezone = useStore((state) => state.selectedTimezone);
    const setRows = useStore((state) => state.setRows);
    const rows = useStore((state) => state.rows);
    const [initialDate, setInitialDate] = useState('');
    const { data: getMe } = useQuery(['getMe'], getUserMe);
    const [dayOfWeek, setDayOfWeek] = useState<string>('');
    const today = useMemo(() => dayjs().format('YYYY-MM-DD'), []);
    const minDate = useMemo(
      () => (getMe?.role === 'ADMIN' || getMe?.role === 'MAIN_SCHEDULER'
          ? undefined
          : today),
      [getMe, today],
    );

    useEffect(() => {
      if (row.date) {
        const timezone = userTz || selectedTimezone;
        const convertedDate = moment(row.date.format())
          .tz(timezone)
          .startOf('day');
        setCustomRepetitionDate(convertedDate);
        setInitialDate(convertedDate.format('YYYY-MM-DD'));
        setDayOfWeek(convertedDate.format('ddd'));

        form.setFieldsValue({
          [`date-${rowIndex}`]: dayjs(convertedDate),
        });

        setRows(
          rows?.map((r, i) => (i === rowIndex ? { ...r, date: convertedDate } : r)),
        );
      }
    }, [userTz]);

    const handleDateChange = useCallback(
      (e: any) => {
        const selectedDateValue = e.target.value;
        if (!selectedDateValue) {
          setDayOfWeek('');
          setInitialDate('');
        } else {
          const selectedDate = new Date(e.target.value);
          const timezone = userTz || selectedTimezone;
          const convertedDate = moment(selectedDate)
            .tz(timezone)
            .startOf('day');

          setCustomRepetitionDate(convertedDate);
          setInitialDate(convertedDate.format('YYYY-MM-DD'));
          setDayOfWeek(convertedDate.format('ddd'));

          setRows(
            rows?.map((r, i) => (i === rowIndex ? { ...r, date: convertedDate } : r)),
          );
        }
      },
      [
        setCustomRepetitionDate,
        setRows,
        rowIndex,
        rows,
        selectedTimezone,
        userTz,
      ],
    );

    return (
      <div className="flex justify-center items-center w-full py-2 px-4 border-b-2 border-gray-200">
        <div className="flex justify-center items-center w-8 h-8">
          <Image
            src="/assets/icons/date.svg"
            alt="calendar icon"
            preview={false}
            width={30}
            height={30}
          />
        </div>
        <div className="w-full justify-center items-center mt-1 flex">
          {dayOfWeek && (
            <span className="font-semibold text-sm">
              {dayOfWeek}
            </span>
          )}
          <input
            type="date"
            placeholder="Start Date"
            value={initialDate && initialDate}
            className="shadow-none font-semibold text-sm outline-none w-full border-none"
            onChange={handleDateChange}
            min={minDate}
          />
        </div>
      </div>
    );
  },
);

export default EventCustomDate;
