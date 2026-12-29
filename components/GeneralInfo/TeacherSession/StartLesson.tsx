import { ExclamationCircleFilled } from '@ant-design/icons';
import { Button, Image, message as antdMessage } from 'antd';
import React from 'react';
import { useMutation } from 'react-query';
import { customMessage as message } from '../../Shared/CustomMessage/CustomMessage';
import { startLesson } from '../../../services/lesson';

export default function StartLesson({
  slotId,
  courseId,
  studentId,
  lessonId,
  refetch,
  disabledBtn,
}: {
  slotId: number;
  courseId: number;
  studentId: number;
  lessonId: number;
  refetch: any;
  disabledBtn: boolean;
}) {
  const { mutate, isLoading } = useMutation(startLesson, {
    onSuccess: (res) => {
      antdMessage.success(res?.message);
      refetch();
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message || 'Failed to start lesson');
    },
  });

  const handleStartLesson = () => {
    mutate({
      slotId,
      courseId,
      studentId,
      lessonId,
    });
  };
  return (
    <div className="w-full rounded-[10px] border-[1px] border-[#D5D5D5] bg-[#F5F6F8] py-[33px] px-[38px] mt-[40px]">
      <div className="w-full rounded-[10px] border-[1px] border-[#D5D5D5] bg-[#fff] py-[34px] px-[25px] space-y-[25px]">
        <div className="inline-flex items-center gap-[10px] rounded-[10px] border-[1px] border-solid border-[#D5D5D5] bg-[#FEF3C7] px-[42px] py-[12px] text-sm text-[#92400E] text-[16px] leading-[16px] font-[400]">
          <ExclamationCircleFilled />
          <span>Preview mode</span>
        </div>

        <div className="w-full space-y-[10px]">
          {/* Title */}
          <h2 className="text-[18px] leading-[20px] font-[400] text-[#000]">
            This lesson is in preview mode. Do you want to start the lesson?
          </h2>

          {/* Description */}
          <p className="text-[16px] leading-[23px] font-[400] text-[#000] opacity-50">
            In preview mode, you can explore this lesson without affecting your progress. Your
            actions here will not be saved to your permanent record.
          </p>
        </div>

        {/* Button */}
        <Button
          type="primary"
          className="h-[54px] w-full rounded-[10px] text-[18px] leading-[12px] font-[400]"
          onClick={handleStartLesson}
          loading={isLoading}
          disabled={disabledBtn}
        >
          <Image src="/assets/icons/start.svg" width={11.4} height={12.79} preview={false} />
          {' '}
          Start
          Lesson
        </Button>
      </div>
    </div>
  );
}
