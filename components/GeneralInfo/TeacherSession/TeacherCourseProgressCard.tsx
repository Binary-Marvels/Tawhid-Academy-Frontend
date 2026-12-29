import { Image, Progress } from 'antd';
import React from 'react';

export default function TeacherCourseProgressCard({
 src, title, progress, completed,
}: any) {
  const imageUrl = src
    ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/${src}`
    : '/assets/images/dummy.jpg';

  return (
    <div className="flex items-center bg-[#F5F6F8] border-[#8E8E93] border-[1px] border-solid rounded-[20px] p-[10px] gap-[10px]">
      <div className="relative w-[104px] h-[68px] overflow-hidden rounded-[5px]">
        <Image
          src={imageUrl}
          alt="course"
          preview={false}
          width={104}
          height={68}
          style={{
            objectFit: 'cover',
            borderRadius: '5px',
          }}
        />
      </div>
      <div className="flex-1">
        <div className="flex items-center gap-[2px] sessionIcon">
          <Image
            src="/assets/icons/lmsLessonIcon.svg"
            alt="course"
            width={13}
            height={13}
            preview={false}
          />
          <span className="font-[600] text-[12px] leading-[12px] py-[2px]">{title}</span>
        </div>
        <div className="flex gap-[5px]">
          <span className="text-[#575759] font-[400] text-[12px] leading-[12px]">Progress</span>
          <span className="font-[500] text-[12px] leading-[12px]">
            {progress}
            %
          </span>
        </div>
        <Progress percent={progress} className="!rounded-0 h-[5px]" showInfo={false} />
      </div>

      <div className="flex h-full justify-end items-end">
        {completed ? (
          <div className="bg-[#029385] text-white !rounded-[4.5px] p-[6px] text-[12px] leading-[12px] font-normal">
            Completed
          </div>
        ) : (
          <div className="rounded-[4.5px] p-[6px] !border-solid !border-[1px] !border-[#D5D5D5] !bg-transparent text-[12px] leading-[12px] font-normal !text-[#575759]">
            In progress
          </div>
        )}
      </div>
    </div>
  );
}
