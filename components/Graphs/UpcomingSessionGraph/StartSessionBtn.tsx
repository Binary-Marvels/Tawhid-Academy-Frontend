/* eslint-disable @typescript-eslint/no-unused-expressions */
import { Button } from 'antd';
import React from 'react';
import { useMutation } from 'react-query';
import { useRouter } from 'next/router';
import moment from 'moment-timezone';
import { customMessage as message } from '../../Shared/CustomMessage/CustomMessage';
import { startSession } from '../../../services/session';

type SlotDataTypes = {
  slotId: number;
  addDate: string;
  slotStartTime: string;
  slotEndTime: string;
  users: any[];
  slot: string;
  status: string;
  timezone: string;
  Lesson: any;
  courses: any;
  demoCourse: any;
  mushafCourse: any;
  AssessmentAttempt: any;
  CourseEnrollment: any;
};

export default function StartSessionBtn({ slotData }: { slotData: SlotDataTypes }) {
  const router = useRouter();

  const {
    slotId,
    addDate,
    slotStartTime: addTimeStart,
    slotEndTime: addTimeEnd,
    users,
    slot: slotType,
    status: slotStatus,
    timezone,
    Lesson,
    courses,
    demoCourse,
    mushafCourse,
    AssessmentAttempt,
    CourseEnrollment,
  } = slotData;

  const { mutate, isLoading } = useMutation(
    () => startSession({
        slotId,
        addDate: moment(addDate)?.toISOString(),
        addTimeStart,
        addTimeEnd,
        users: users?.map((u) => ({ id: u?.id, role: u?.role })),
        slotType,
        slotStatus,
        timezone,
        lessonId: Lesson?.id,
        courseId: courses?.id,
        demoCourseId: demoCourse?.id,
        mushafId: mushafCourse?.id,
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

  const hideButton = slotType === 'DEMO'
    && AssessmentAttempt?.status === 'SUBMITTED';

  const showRetakeDemo = slotType === 'DEMO' && !AssessmentAttempt
  && CourseEnrollment?.isCompleted;

  return (
    <div className="flex gap-4 items-center">
      {slotType !== 'DEMO' ? (
        <Button
          className="bg-[#F1AB16] !p-0 !px-4 text-white rounded-md text-[12px] !leading-3 font-medium transition-colors tablet:text-[11px] tablet:!leading-[11px] tablet:!px-2"
          onClick={() => mutate()}
          loading={isLoading}
        >
          <span>
            Start Session
            {' '}
            <span className="ml-1">{'>'}</span>
          </span>
        </Button>
      ) : (
        !hideButton && (
          <Button
            className="bg-[#F1AB16] !p-0 !px-4 text-white rounded-md text-[12px] !leading-3 font-medium transition-colors tablet:text-[11px] tablet:!leading-[11px] tablet:!px-2"
            onClick={() => mutate()}
            loading={isLoading}
          >
            {showRetakeDemo ? (
              'Retake Demo'
            ) : (
              <span>
                Start Session
                {' '}
                <span className="ml-1">{'>'}</span>
              </span>
            )}
          </Button>
        )
      )}
    </div>
  );
}
