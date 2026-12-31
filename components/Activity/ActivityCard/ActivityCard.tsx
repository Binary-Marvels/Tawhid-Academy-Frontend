/* eslint-disable react/require-default-props */
import React from 'react';
import { Button, Image } from 'antd';
import { useRouter } from 'next/router';
import dayjs from 'dayjs';
import relativeTime from 'dayjs/plugin/relativeTime';

dayjs.extend(relativeTime);

export interface ActivityCardProps {
  id: number;
  title: string;
  description: string;
  updatedAt?: string;
  point?: number;
  totalLessons?: number;
  totalCourses?: number;
  totalUnits?: number;
  Image?: { url: string };
  ActivitySequence?: { id: number }[];
  DemoCourse?: { id: number; title: string }[];
}

function ActivityCard({ card }: { card: ActivityCardProps }) {
  const router = useRouter();

  const getImageSrc = () => {
    if (!card.Image?.url) return '/assets/images/dummy.jpg';
    const normalized = card.Image.url.replace(/\\/g, '/');
    if (normalized.startsWith('http') || normalized.startsWith('/')) return normalized;
    return `${process.env.NEXT_PUBLIC_BACKEND_URL}/${normalized}`;
  };
  const imageSrc = getImageSrc();
  const lessonCount = card?.totalLessons ?? 0;
  const demoCount = card?.DemoCourse?.length ?? 0;

  return (
    <div
      className="mobile:max-w-full max-w-[265px] w-full rounded-[10px] border-[1px] border-solid border-[#8E8E93] bg-white flex flex-col"
      style={{ boxShadow: '0px 2px 5px rgba(38, 51, 77, 0.03)' }}
    >
      <div className="p-[5px] pb-[10px]">
        <div className="relative w-full h-[141px]">
          <Image
            preview={false}
            src={imageSrc}
            alt={card.title}
            height="100%"
            width="100%"
            className="object-cover w-full h-full rounded-[10px]"
          />
        </div>
      </div>
      <div className="flex flex-col gap-[5px] px-[15px] pr-[10px] pb-[10px] flex-1">
        <div className="flex items-center gap-[10px] flex-wrap">
          <div className="flex items-center gap-[5px]">
            <Image
              src="/assets/icons/lmsLessonIcon.svg"
              preview={false}
              alt="lessons"
              width={24}
              height={24}
            />
            <span className="text-[12px] font-[500] leading-[13px] text-[#575759]">
              {lessonCount}
              {' '}
              Lessons
            </span>
          </div>
          {demoCount > 0 && (
            <span className="text-[12px] font-[500] leading-[13px] text-[#F1AB16]">
              {demoCount}
              {' '}
              Demo
            </span>
          )}
          {card.point !== undefined && card.point !== null && (
            <div className="flex items-center gap-[5px]">
              <Image
                src="/assets/icons/points.svg"
                preview={false}
                alt="points"
                width={16}
                height={16}
              />
              <span className="text-[12px] font-[500] leading-[13px] text-[#575759]">
                {card.point}
                {' '}
                Points
              </span>
            </div>
          )}
        </div>
        <h3 className="text-[14px] font-[600] leading-[18px] text-black line-clamp-1 truncate m-0 overflow-hidden">
          {card.title}
        </h3>
        <p
          className="text-[10px] font-[400] leading-[16px] text-black opacity-70 line-clamp-2 m-0 overflow-hidden"
          style={{ height: '32px' }}
        >
          {card.description}
        </p>
        {card.updatedAt && (
          <span className="text-[10px] font-[400] leading-[16px] text-[#868686]">
            Edited
            {' '}
            {dayjs(card.updatedAt).fromNow()}
          </span>
        )}
        <Button
          className="!bg-[#F1AB16] !text-white !border-transparent !rounded-[4.5px] !text-[12px] !font-[500] !leading-[14px] w-full !h-[25px] mt-auto"
          onClick={() => router.push(`/activities/view-activity?id=${card.id}`)}
        >
          View Activity
        </Button>
      </div>
    </div>
  );
}

export default ActivityCard;
