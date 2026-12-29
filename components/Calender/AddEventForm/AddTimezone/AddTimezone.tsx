/* eslint-disable no-lonely-if */
import { Image } from 'antd';
import React, { useEffect, useState } from 'react';
import { useQuery } from 'react-query';
import SharedTreeSelector from '../SharedTreeSelecter/SharedTreeSelecter';
import { timeZoneOptionModel } from '../../../../utils/calenderDropdownOptions.utils';
import { getUserByID, getUserMe } from '../../../../services/viewProfile';
import { queryClient } from '../../../../pages/_app';
import { useStore } from '../../../../store/store';

const slotTypeCategories = {
  generalTypes: [
    'TRAINING',
    'INTERVIEW',
    'MEETING',
    'LEAVE',
    'BREAK',
    "RAMADAN_BREAK",
    'NOT_AVAILABLE',
  ],
  studentTypes: ['REGULAR', 'COVER_UP', 'DEMO'],
};

function AddTimezone({
  form,
  slotTypeValue,
  studentId,
  setUserTz,
  userTz,
}: {
  form: any;
  slotTypeValue: any;
  studentId?: number | null;
  setUserTz: (value: string) => void;
  userTz: string | undefined;
}) {
  const [isTreeSelectRender, setIsTreeSelectRender] = useState<any>(false);
  const selectedUserCalendar = useStore(
    (state: any) => state.selectedUserCalendar,
  );

  useQuery(['get-me-for-timezone'], () => getUserMe(), {
    onSuccess: (response: any) => {
      if (response?.role === 'ADMIN') {
        setUserTz(response?.Admin?.timezone);
      } else if (response?.role === 'SCHEDULER') {
        setUserTz(response?.Scheduler?.timezone);
      } else if (response?.role === 'LMS_MANAGER') {
        setUserTz(response?.LmsManager?.timezone);
      } else if (response?.role === 'MAIN_SCHEDULER') {
        setUserTz(response?.MainScheduler?.timezone);
      } else if (response?.role === 'HR') {
        setUserTz(response?.Hr?.timezone);
      } else if (response?.role === 'AGENT') {
        setUserTz(response?.Agent?.timezone);
      }
    },
    enabled: false,
  });

  useQuery(
    ['student-for-tz', studentId],
    () => getUserByID({ userId: `${studentId}` }),
    {
      onSuccess: (response: any) => {
        setUserTz(response?.user?.Student?.timezone);
      },

      enabled: false,
    },
  );

  useEffect(() => {
    if (slotTypeValue !== null) {
      if (
        slotTypeValue !== 'REGULAR'
        && slotTypeValue !== 'COVER_UP'
        && slotTypeValue !== 'DEMO'
      ) {
        if (selectedUserCalendar?.myCalendar) {
          queryClient.refetchQueries(['get-me-for-timezone']);
        } else {
          if (selectedUserCalendar?.timezone) {
            setUserTz(selectedUserCalendar?.timezone);
          } else {
            queryClient.refetchQueries(['get-me-for-timezone']);
          }
        }
      } else if (studentId) {
        queryClient.refetchQueries(['student-for-tz', studentId]);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slotTypeValue, studentId, selectedUserCalendar]);

  useEffect(() => {
    setIsTreeSelectRender(
      slotTypeValue !== null
      && (slotTypeCategories.generalTypes.includes(slotTypeValue)
        || (slotTypeCategories.studentTypes.includes(slotTypeValue)
          && !!studentId))
      && !!userTz,
    );
  }, [studentId, userTz, slotTypeValue]);

  return (
    <div className="w-full">
      {isTreeSelectRender && userTz && (
        <div
          className="flex justify-center items-center py-[10px] px-[20px] border w-full"
          style={{ borderBottom: '2px solid  #F5F6F7' }}
        >
          <div className="flex justify-center items-center w-[30px] h-[30px]">
            <Image
              src="/assets/icons/timeZone.svg"
              alt="img"
              preview={false}
              width={30}
              height={30}
            />
          </div>

          <SharedTreeSelector
            initialTimezone={userTz}
            isTimezone
            name="timeZone"
            placeholder="Time Zone"
            disabled
            treeData={timeZoneOptionModel}
            multiple={false}
            loading={false}
            form={form}
          />
        </div>
      )}
    </div>
  );
}

AddTimezone.defaultProps = {
  studentId: false,
};

export default AddTimezone;
