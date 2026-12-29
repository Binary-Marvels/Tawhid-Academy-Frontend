import { Button, message } from 'antd';
import React from 'react';
import { useMutation } from 'react-query';
import { useRouter } from 'next/router';
import moment from 'moment-timezone';
import { startSession } from '../../../services/session';

export default function StartSessionBtnCalendar({ slotData }: { slotData: any }) {
  const router = useRouter();

  const {
    parentSlotId: slotId,
    addDate,
    slotStartTime: addTimeStart,
    slotEndTime: addTimeEnd,
    users,
    slotType,
    status: slotStatus,
    timezone,
    lesson,
    courses,
    LessonAttempt,
  } = slotData;

  // ✅ Determine correct lessonId
  const incompleteAttempt = Array.isArray(LessonAttempt)
    ? LessonAttempt?.find((attempt: any) => attempt?.isCompleted === false)
    : null;

  const lessonId = incompleteAttempt ? incompleteAttempt?.lessonId : lesson?.id;

  const { mutate, isLoading } = useMutation(
    () => startSession({
        slotId,
        addDate: moment(addDate)?.toISOString(),
        addTimeStart,
        addTimeEnd,
        users: users?.map((u: any) => ({ id: u?.id, role: u?.role })),
        slotType,
        slotStatus,
        timezone,
        lessonId,
        courseId: courses?.id,
      }),
    {
      onSuccess: (res) => {
        router.push(`/lessons/teacher-session?id=${res?.slotId}`);
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
    },
  );
  return (
    <div className="flex gap-4 items-center">
      <Button
        className="bg-[#029385] !p-0 !px-4 text-white rounded-md text-[12px] !leading-3 font-medium transition-colors"
        onClick={() => mutate()}
        loading={isLoading}
      >
        Start Session &gt;
      </Button>
    </div>
  );
}
