import React from 'react';
import { Button, Image, message as antdMessage } from "antd";
import { useMutation } from "react-query";
import { customMessage as message } from '../../Shared/CustomMessage/CustomMessage';
import { startLesson } from "../../../services/lesson";

export default function RetakeLesson({
  slotId,
  courseId,
  studentId,
  lessonId,
  refetch,
}: {
  slotId: number;
  courseId: number;
  studentId: number;
  lessonId: number;
  refetch: any;
}) {
  const { mutate, isLoading } = useMutation(startLesson, {
    onSuccess: (res: any) => {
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
        <div className="w-full space-y-[10px]">
          <h2 className="text-[18px] leading-[20px] font-[400] text-[#000]">
            Your lesson is completed do you wish to take this lesson?
          </h2>
          <p className="text-[16px] leading-[23px] font-[400] text-[#000] opacity-50">
            Retaking this lesson will allow you to review and improve your understanding.
          </p>
        </div>

        <Button
          type="primary"
          className="h-[54px] w-full rounded-[10px] text-[18px] leading-[12px] font-[400]"
          onClick={handleStartLesson}
          loading={isLoading}
        >
          <Image src="/assets/icons/start.svg" width={11.4} height={12.79} />
          Retake Lesson
        </Button>
      </div>
    </div>
  );
}
