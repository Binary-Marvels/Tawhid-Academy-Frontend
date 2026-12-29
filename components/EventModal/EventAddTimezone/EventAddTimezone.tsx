import { Image } from 'antd';
import React, { useEffect, useState } from 'react';
import { useQuery } from 'react-query';
import { getUserByID, getUserMe } from '../../../services/viewProfile';
import { queryClient } from '../../../pages/_app';
import { timeZoneOptionModel } from '../../../utils/calenderDropdownOptions.utils';
import EventSharedTreeSelecter from '../EventSharedTreeSelecter/EventSharedTreeSelecter';

const slotTypeCategories = {
  generalTypes: ['TRAINING', 'INTERVIEW', 'MEETING', 'LEAVE', 'RAMADAN_BREAK', 'BREAK'],
  studentTypes: ['REGULAR', 'COVER_UP', 'DEMO'],
};

function EventAddTimezone({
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

  useQuery(['get-me-for-timezone'], () => getUserMe(), {
    onSuccess: (response: any) => {
      if (response?.role === 'ADMIN') {
        setUserTz(response?.Admin?.timezone);
      } else if (response?.role === 'SCHEDULER') {
        setUserTz(response?.Scheduler?.timezone);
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
        queryClient.refetchQueries(['get-me-for-timezone']);
      } else if (studentId) {
        queryClient.refetchQueries(['student-for-tz', studentId]);
      }
    }
  }, [slotTypeValue, studentId]);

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

          <EventSharedTreeSelecter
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

EventAddTimezone.defaultProps = {
  studentId: false,
};

export default EventAddTimezone;
