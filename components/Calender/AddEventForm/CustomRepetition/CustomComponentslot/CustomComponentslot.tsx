/* eslint-disable no-nested-ternary */
/* eslint-disable react/jsx-indent */
/* eslint-disable max-len */
/* eslint-disable no-self-compare */
/* eslint-disable @typescript-eslint/no-shadow */
import React, { useEffect, useState } from 'react';
import { useQuery } from 'react-query';
import dayjs from 'dayjs';
import moment from 'moment-timezone';
import { MinusCircleOutlined, PlusCircleOutlined } from '@ant-design/icons';
import CustomDate from '../CustomDate/CustomDate';
import CustomUsers from '../CustomUsers/CustomUsers';
import { useStore } from '../../../../../store/store';
import { getAvailableUser } from '../../../../../services/viewProfile';
import useDebounce from '../../../../../utils/debounce';
import CustomTeachers from '../CustomTeachers/CustomTeachers';
import CustomTime from '../CustomTime/CustomTime';
import {
  addDateToUtcPerTz,
  timeIntoMins,
  tzToUtcConvertorForAvUser,
} from '../../../../../utils/calender.utils';
import transformData from '../../../../../utils/store.utils';

function CustomComponentslot({
  row,
  form,
  rowIndex,
  teacherId,
  slotTypeValue,
  selectedStudent,
  roles,
  customRepetitionValue,
  userTz,
}: {
  row: any;
  form: any;
  roles: any;
  selectedStudent: any;
  teacherId: any;
  rowIndex: any;
  slotTypeValue: any;
  customRepetitionValue: any;
  userTz?: string | undefined;
}) {
  const timezone = useStore((state: any) => state.timezone);
  // const setUserData = useStore((state: any) => state.setUserData);
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  // const userData = useStore((state: any) => state.userData);
  const offset = useStore((state: any) => state.offset);
  const setOffset = useStore((state: any) => state.setOffset);
  const rows = useStore((state: any) => state.rows);
  const setRows = useStore((state: any) => state.setRows);
  const selectedUserCalendar = useStore((state: any) => state.selectedUserCalendar);
  // const setIsUserAvailable = useStore((state: any) => state.setIsUserAvailable);
  // const isUserAvailable = useStore((state: any) => state.isUserAvailable);
  const [customRepetitionStartDate, setCustomRepetitionStartDate] = useState<any>(null);
  const [customRepetitionEndDate, setCustomRepetitionEndDate] = useState<any>(null);
  const [customRepetitionDate, setCustomRepetitionDate] = useState<any>(null);
  const [searchString, setSearchString] = useState<string>('');
  const debouncedSearchTerm = useDebounce(searchString, 300);
  const [userData, setUserData] = useState<any>();
  const [customUserData, setCustomUserData] = useState<any>();
  const [time, setTime] = useState<any>({ startTime: '', endTime: '' });
  const nextSlotsData = useStore((state: any) => state.nextSlotsData);
  const setInvalidSlots = useStore((state: any) => state.setInvalidSlots);
  const invalidSlots = useStore((state: any) => state.invalidSlots);

  const {
    data: availableUserData,
    isLoading: availableUserIsLoading,
    refetch: availableUserRefetch,
  } = useQuery(
    [
      'get-all-available-users-custom-component',
      customRepetitionStartDate,
      customRepetitionEndDate,
      roles,
      debouncedSearchTerm,
      offset,
      timezone,
      selectedStudent,
      customRepetitionValue,
      customRepetitionDate,
    ],
    () => getAvailableUser({
        userRoles: roles,
        courseId: nextSlotsData?.course?.id,
        slotType: nextSlotsData?.slotType,
        slotTimeStart: `${timeIntoMins({
          timeStr: customRepetitionStartDate.format('YYYY-MM-DD HH:mm:ss'),
          timezone: timezone?.split('-')[0],
          orgDate: addDateToUtcPerTz({
            date: customRepetitionDate,
            timezone,
            selectedTimezone,
          }),
        })}`,
        slotTimeEnd: `${timeIntoMins({
          timeStr: customRepetitionEndDate.format('YYYY-MM-DD HH:mm:ss'),
          timezone: timezone?.split('-')[0],
          orgDate: addDateToUtcPerTz({
            date: customRepetitionDate,
            timezone,
            selectedTimezone,
          }),
        })}`,
        addTimeStart: tzToUtcConvertorForAvUser({
          timeStr: customRepetitionStartDate.format('YYYY-MM-DD HH:mm:ss'),
          timezone: timezone.split('-')[0],
          orgDate: addDateToUtcPerTz({
            date: customRepetitionDate,
            timezone,
            timeChange: !!userTz,
          }),
        }),
        addTimeEnd:
          tzToUtcConvertorForAvUser({
            timeStr: customRepetitionEndDate.format('YYYY-MM-DD HH:mm:ss'),
            timezone: timezone.split('-')[0],
            orgDate: addDateToUtcPerTz({
              date: customRepetitionDate,
              timezone,
              timeChange: !!userTz,
            }),
          })
          < tzToUtcConvertorForAvUser({
            timeStr: customRepetitionStartDate.format('YYYY-MM-DD HH:mm:ss'),
            timezone: timezone.split('-')[0],
            orgDate: addDateToUtcPerTz({
              date: customRepetitionDate,
              timezone,
              timeChange: !!userTz,
            }),
          })
            ? moment(
                tzToUtcConvertorForAvUser({
                  timeStr: customRepetitionEndDate.format('YYYY-MM-DD HH:mm:ss'),
                  timezone: timezone.split('-')[0],
                  orgDate: addDateToUtcPerTz({
                    date: customRepetitionDate,
                    timezone,
                    timeChange: !!userTz,
                  }),
                }),
              )
                .utc()
                .add(1, 'day')
                .format()
            : tzToUtcConvertorForAvUser({
                timeStr: customRepetitionEndDate.format('YYYY-MM-DD HH:mm:ss'),
                timezone: timezone.split('-')[0],
                orgDate: addDateToUtcPerTz({
                  date: customRepetitionDate,
                  timezone,
                  timeChange: !!userTz,
                }),
              }),
        addDate: addDateToUtcPerTz({
          date: customRepetitionDate,
          timezone,
          timeChange: !!userTz,
        }),
        ...((slotTypeValue === 'REGULAR'
          || slotTypeValue === 'DEMO'
          || slotTypeValue === 'COVER_UP'
          || slotTypeValue === 'LEAVE'
          || slotTypeValue === 'BREAK'
          || slotTypeValue === 'RAMADAN_BREAK'
          || slotTypeValue === 'NOT_AVAILABLE')
        && selectedUserCalendar
        && (!nextSlotsData || nextSlotsData?.teachers?.length > 0)
          ? { userId: selectedUserCalendar.id }
          : {}),
        search: debouncedSearchTerm,
        offset,
        timezone,
        repetitionValue: customRepetitionValue,
        ...(selectedStudent ? { studentId: selectedStudent } : {}),
      }),
    {
      onSuccess: (data) => {
        if (
          (slotTypeValue === 'REGULAR'
            || slotTypeValue === 'DEMO'
            || slotTypeValue === 'COVER_UP'
            || slotTypeValue === 'LEAVE'
            || slotTypeValue === 'BREAK'
            || slotTypeValue === 'RAMADAN_BREAK'
            || slotTypeValue === 'NOT_AVAILABLE')
          && (!nextSlotsData || nextSlotsData?.teachers?.length > 0)
        ) {
          if (
            (slotTypeValue === 'REGULAR'
              || slotTypeValue === 'DEMO'
              || slotTypeValue === 'COVER_UP')
            && !!selectedStudent
          ) {
            const availableUsers = data?.users?.map((user: any) => user.data).flat();
            const currentDateKey = row?.date?.format('YYYY-MM-DD');

            if (!currentDateKey) return;

            const isUserAvailable = availableUsers.find(
              (user: any) => user.id === selectedUserCalendar.id,
            );

            if (!isUserAvailable) {
              setInvalidSlots(() => {
                const safePrev = Array.isArray(invalidSlots) ? invalidSlots : [];

                if (!currentDateKey) return safePrev;

                if (safePrev.includes(currentDateKey)) return safePrev;

                return [...safePrev, currentDateKey];
              });
            } else {
              setInvalidSlots((prev: any) => prev.filter((d: any) => d !== currentDateKey));
            }
          }
        } else {
          setUserData({
            users: [...(userData?.users || []), ...(data?.users || [])],
          });
          setCustomUserData(
            transformData({
              allCounts: data?.allCounts,
              users: [...(userData?.users || []), ...(data?.users || [])],
            }),
          );
        }
      },
      enabled:
        !!(roles?.length > 0)
        && timezone?.length !== 0
        && !!customRepetitionStartDate
        && !!customRepetitionEndDate
        && !!timezone
        && !!customRepetitionValue
        && (slotTypeValue === 'REGULAR' && !!selectedStudent
          ? true
          : !!(slotTypeValue === 'BREAK' || slotTypeValue === 'NOT_AVAILABLE')),
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
    },
  );

  const handleTimeOk = (item: any, rowIndex?: any) => {
    const value: any = item;
    if (moment(value[0]).isSame(rows[rowIndex]?.time[0])) {
      if (userTz) {
        // only change second value
        const endTimeTemp = moment(value[1]);
        const prevTimeEnd = moment(rows[rowIndex]?.time[1]).tz(userTz);
        const endTime = moment(endTimeTemp)
          .tz(userTz)
          .set({
            date: prevTimeEnd.date(),
            month: prevTimeEnd.month(),
            year: prevTimeEnd.year(),
            hours: endTimeTemp.hour(),
            minutes: endTimeTemp.minutes() === 0 ? 0 : 30,
          });

        setRows(
          rows?.map((row: any, ind: number) => {
            if (ind === +rowIndex) {
              return { ...row, time: [row.time[0], endTime] };
            }
            return row;
          }),
        );

        form.setFieldsValue({
          [`time - ${rowIndex}`]: [
            dayjs(rows[rowIndex].time[0] || '', {
              format: 'h:mm a',
            }).tz(userTz),
            dayjs(endTime || '', {
              format: 'h:mm a',
            }).tz(userTz),
          ],
        });

        setCustomRepetitionEndDate(endTime);
        setTime({
          ...time,
          endTime,
        });
      } else {
        // only change second value
        const endTimeTemp = moment(value[1]);
        const prevTimeEnd = moment(rows[rowIndex]?.time[1]).tz(selectedTimezone);
        const endTime = moment(endTimeTemp)
          .tz(selectedTimezone)
          .set({
            date: prevTimeEnd.date(),
            month: prevTimeEnd.month(),
            year: prevTimeEnd.year(),
            hours: endTimeTemp.hour(),
            minutes: endTimeTemp.minutes() === 0 ? 0 : 30,
          });
        setRows(
          rows?.map((row: any, ind: number) => {
            if (ind === +rowIndex) {
              return { ...row, time: [row.time[0], endTime] };
            }
            return row;
          }),
        );

        // form.setFieldsValue({ [time-${rowIndex}]: [startTime, endTime] });
        form.setFieldsValue({
          [`time - ${rowIndex}`]: [
            dayjs(rows[rowIndex].time[0] || '', {
              format: 'h:mm a',
            }).tz(selectedTimezone),
            dayjs(endTime || '', {
              format: 'h:mm a',
            }).tz(selectedTimezone),
          ],
        });

        setCustomRepetitionEndDate(endTime);
        setTime({
          ...time,
          endTime,
        });
      }
    } else {
      // eslint-disable-next-line no-console
      console.log('CHANGE VALUES WITH RESPECT TO FIRST DATE');
      if (userTz) {
        const selectedTime: any = value && moment(value[0]);
        const prevTimeStart = moment(rows[rowIndex]?.time[0]).tz(userTz);

        const getSelectedMinutes = selectedTime.minute();
        let newMinutes;
        if (getSelectedMinutes === 0) {
          newMinutes = 0;
        } else {
          newMinutes = 30;
        }

        const startTime: any = selectedTime
          && moment(selectedTime.format()).tz(userTz).set({
            date: prevTimeStart.date(),
            month: prevTimeStart.month(),
            year: prevTimeStart.year(),
            hours: selectedTime.hour(),
            minutes: newMinutes,
          });

        // const startTime = moment(value[0].format()).tz(userTz);
        const endTime = moment(startTime.format()).tz(userTz).add(30, 'minutes');
        setRows(
          rows?.map((row: any, ind: number) => {
            if (ind === +rowIndex) {
              return { ...row, time: [startTime, endTime] };
            }
            return row;
          }),
        );
        // form.setFieldsValue({ [time-${rowIndex}]: [startTime, endTime] });
        form.setFieldsValue({
          [`time - ${rowIndex}`]: [
            dayjs(startTime || '', {
              format: 'h:mm a',
            }).tz(userTz),
            dayjs(endTime || '', {
              format: 'h:mm a',
            }).tz(userTz),
          ],
        });
        setCustomRepetitionStartDate(startTime);
        setCustomRepetitionEndDate(endTime);
        setTime({
          startTime,
          endTime,
        });
      } else {
        const selectedTime: any = value && dayjs(value[0]);
        const prevTimeStart = moment(rows[rowIndex]?.time[0]).tz(selectedTimezone);
        const getSelectedMinutes = selectedTime.minute();
        let newMinutes;
        if (getSelectedMinutes === 0) {
          newMinutes = 0;
        } else {
          newMinutes = 30;
        }

        const startTime: any = selectedTime
          && moment(selectedTime).tz(selectedTimezone).set({
            date: prevTimeStart.date(),
            month: prevTimeStart.month(),
            year: prevTimeStart.year(),
            hours: selectedTime.hour(),
            minutes: newMinutes,
          });
        // const startTime = moment(value[0].format()).tz(userTz);
        const endTime = moment(startTime.format()).tz(selectedTimezone).add(30, 'minutes');
        setRows(
          rows?.map((row: any, ind: number) => {
            if (ind === +rowIndex) {
              return { ...row, time: [startTime, endTime] };
            }
            return row;
          }),
        );
        // form.setFieldsValue({ [time-${rowIndex}]: [startTime, endTime] });
        form.setFieldsValue({
          [`time - ${rowIndex}`]: [
            dayjs(startTime || '', {
              format: 'h:mm a',
            }).tz(selectedTimezone),
            dayjs(endTime || '', {
              format: 'h:mm a',
            }).tz(selectedTimezone),
          ],
        });
        setCustomRepetitionStartDate(startTime);
        setCustomRepetitionEndDate(endTime);
        setTime({
          startTime,
          endTime,
        });
      }
    }
  };

  const handleSearch = (value: string) => {
    setSearchString(value);
  };

  useEffect(() => {
    if (!!customRepetitionStartDate && !!customRepetitionEndDate) {
      setUserData({});
      setOffset({});
      if (slotTypeValue && customRepetitionValue && customRepetitionValue !== 'Custom') {
        availableUserRefetch();
      }
    }
    return () => {};
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    customRepetitionStartDate,
    customRepetitionEndDate,
    debouncedSearchTerm,
    roles,
    timezone,
    customRepetitionValue,
  ]);

  const addRow = (value: any) => {
    const formattedDate = value?.date
      ? dayjs(value?.date?.format()).tz(userTz || selectedTimezone)
      : '';
    const addRowTime = value?.time ? [value?.time?.startTime, value?.time?.endTime] : '';
    if (
      slotTypeValue === 'REGULAR'
      || slotTypeValue === 'DEMO'
      || slotTypeValue === 'COVER_UP'
      || slotTypeValue === 'LEAVE'
      || slotTypeValue === 'BREAK'
      || slotTypeValue === 'NOT_AVAILABLE'
    ) {
      setRows([
        ...rows,
        {
          time: addRowTime,
          date: formattedDate,
          users: selectedUserCalendar.id,
        },
      ]);
    } else {
      setRows([
        ...rows,
        {
          time: addRowTime,
          date: formattedDate,
          users: '',
        },
      ]);
    }
  };

  const removeRow = (rowIndex: number) => {
    const removedDate = rows[rowIndex]?.date?.format('YYYY-MM-DD');

    const remainingRows = rows?.filter((row: any, index: number) => index !== +rowIndex);
    setRows(remainingRows);

    if (removedDate) {
      setInvalidSlots((prev: any) => prev?.filter((d: any) => d !== removedDate));
    }
  };

  const updateRowField = (index: number, field: any, value: any) => {
    // eslint-disable-next-line max-len
    const updatedRows = rows.map((row: any, i: number) => (i === index ? { ...row, [field]: value } : row));
    setRows(updatedRows);
  };

  // Check if the user is available in the future slots and force create enable or disable
  useEffect(() => {
    const safeInvalidSlots = Array.isArray(invalidSlots) ? invalidSlots : [];

    const currentDateKey = row?.date?.format('YYYY-MM-DD');

    const isCurrentRowInvalid = safeInvalidSlots.includes(currentDateKey);

    if (isCurrentRowInvalid) {
      form.setFields([
        {
          name: `users-${rowIndex}`,
          errors: ['The user is not available in this slot!'],
        },
      ]);
    } else {
      form.setFields([
        {
          name: `users-${rowIndex}`,
          errors: [],
        },
      ]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invalidSlots, row?.date]);

  return (
    <div className="relative w-full" key={row?.date}>
      <div className="flex w-full">
        <CustomDate
          row={row}
          rowIndex={rowIndex}
          setCustomRepetitionDate={setCustomRepetitionDate}
          form={form}
          userTz={userTz}
        />
        <CustomTime
          form={form}
          time={time}
          setTime={setTime}
          rows={rows}
          handleOK={handleTimeOk}
          row={row}
          rowIndex={rowIndex}
          setCustomRepetitionStartDate={setCustomRepetitionStartDate}
          setCustomRepetitionEndDate={setCustomRepetitionEndDate}
          userTz={userTz}
        />
      </div>
      {slotTypeValue === 'REGULAR'
      || slotTypeValue === 'DEMO'
      || slotTypeValue === 'COVER_UP'
      || slotTypeValue === 'LEAVE'
      || slotTypeValue === 'BREAK'
      || slotTypeValue === 'RAMADAN_BREAK'
      || slotTypeValue === 'NOT_AVAILABLE' ? (
        <CustomTeachers
          preSelectedTeacher={!nextSlotsData || nextSlotsData?.teachers?.length > 0}
          key={rowIndex}
          form={form}
          availableUserIsLoading={availableUserIsLoading}
          row={row}
          handleSearch={handleSearch}
          treeData={customUserData}
          rowIndex={rowIndex}
          updateRowField={updateRowField}
        />
      ) : (
        <CustomUsers
          key={rowIndex}
          treeData={customUserData}
          customRepetitionStartDate={customRepetitionStartDate}
          customRepetitionValue={customRepetitionValue}
          customRepetitionEndDate={customRepetitionEndDate}
          customRepetitionDate={customRepetitionDate}
          form={form}
          rowIndex={rowIndex}
          allCounts={availableUserData?.allCounts}
          availableUserIsLoading={availableUserIsLoading}
          handleSearch={handleSearch}
          teacherId={teacherId}
          updateRowField={updateRowField}
          slotTypeValue={slotTypeValue}
        />
      )}

      <div className="flex  absolute right-[5px] top-[12px] z-10 ">
        {customRepetitionDate !== null
          && customRepetitionStartDate !== null
          && rows.length > 0
          && rowIndex === rows.length - 1 && (
            <div
              className={
                customRepetitionDate
                  ? 'flex justify-center items-center w-[25px] cursor-pointer'
                  : 'flex justify-center items-center w-[25px]  cursor-not-allowed'
              }
            >
              <PlusCircleOutlined
                className="flex justify-center items-center text-white bg-[#00000096] border-[#00000096] rounded-full text-[25px]"
                onClick={() => {
                  const formattedDate = row.time[0]
                    ? moment(row.time[0].format())
                        .tz(userTz || selectedTimezone)
                        .add(1, 'day')
                        .startOf('day')
                    : moment(customRepetitionDate)
                        .tz(userTz || selectedTimezone)
                        .add(1, 'day')
                        .startOf('day');

                  const startTime = moment(customRepetitionStartDate.format())
                    .tz(userTz || selectedTimezone)
                    .set({
                      date: formattedDate.date(),
                      year: formattedDate.year(),
                      month: formattedDate.month(),
                    });
                  const endTime = moment(customRepetitionEndDate.format())
                    .tz(userTz || selectedTimezone)
                    .set({
                      date: formattedDate.date(),
                      year: formattedDate.year(),
                      month: formattedDate.month(),
                    });

                  addRow({
                    date: formattedDate,
                    time: {
                      startTime,
                      endTime,
                    },
                  });
                }}
              />
            </div>
          )}
        {rows.length > 1 && (
          <div className="flex justify-center items-center w-[25px] cursor-pointer">
            {rowIndex === rows.length - 1 && (
              <MinusCircleOutlined
                className="flex justify-center items-center text-white bg-[#00000096] border-[#00000096] rounded-full text-[25px]"
                onClick={() => removeRow(rowIndex)}
              />
            )}
            {rowIndex !== rows.length - 1 && (
              <MinusCircleOutlined
                className="flex justify-center items-center text-white bg-[#00000096] border-[#00000096] rounded-full text-[25px]"
                onClick={() => removeRow(rowIndex)}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}

CustomComponentslot.defaultProps = {
  userTz: false,
};

export default CustomComponentslot;
