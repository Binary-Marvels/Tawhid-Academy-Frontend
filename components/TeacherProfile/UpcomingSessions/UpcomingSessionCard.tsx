import { Image, Progress } from 'antd';
import dayjs from 'dayjs';
import React from 'react';
import { useStore } from '../../../store/store';
import StartSessionBtn from '../../Graphs/UpcomingSessionGraph/StartSessionBtn';
import slotColors from '../../../utils/slotTypeColors';
import nameInitial from '../../../utils/nameInitial';

export interface UpcomingSessionProps {
  id: number;
  name: string;
  desc: string;
  units: number;
  totalUnits: number;
  lesson: number;
  totalLesson: number;
  quiz: number;
  totalQuizzes: number;
  time: string;
}

export interface DataProps {
  data: UpcomingSessionProps;
}

function UpcomingSessionCard({ data }: any) {
  const selectedTimezone = useStore((state: any) => state?.selectedTimezone);
  const currentComputerTimezone = useStore((state: any) => state?.currentComputerTimezone);
  const timezone = selectedTimezone || currentComputerTimezone || 'UTC';
  const raw = localStorage.getItem('toheeda-academy') as any;
  const parsedDataUser = JSON.parse(raw);
  const userRole = parsedDataUser?.User?.role;
  const student = data?.users?.find((user: any) => user?.role === 'STUDENT');
  const { progress } = data;
  const isMushaf = !!data?.mushafCourse;
  const mushafProgress = data?.MushafProgress;

  const completed = data?.LessonProgress?.completedSlides || 0;
  const total = data?.LessonProgress?.totalSlides || 0;

  // avoid division by zero
  const percent = total > 0 ? Math.round((completed / total) * 100) : 0;

  const slotType = (data?.slot ?? 'DEFAULT') as keyof typeof slotColors;
  const bgColor = slotColors[slotType] ?? slotColors.DEFAULT;
  const slotStart = dayjs(data?.slotStartTime).tz(timezone);
  const slotEnd = dayjs(data?.slotEndTime).tz(timezone);

  return (
    <div className="border-[1px] border-solid border-[#8E8E93] rounded-[20px] shadow-md p-[10px] flex flex-col gap-[8px] w-full mx-auto">
      <div className="flex items-center gap-[10px]">
        <div className="flex-shrink-0">
          <div className="w-[50px] h-[50px] rounded-full overflow-hidden">
            {student?.src ? (
              <Image
                preview={false}
                src={student?.src}
                alt=""
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="!w-full !h-full flex justify-center items-center text-[20px] text-white font-bold bg-primary_color">
                {nameInitial(student?.firstName, student?.lastName)}
              </div>
            )}
          </div>
        </div>
        <div className="flex-1 min-w-0 flex flex-col gap-[4px]">
          <h3 className="text-[15px] mobile:text-[13px] font-semibold !leading-[18px] text-black truncate max-w-full">
            {student?.firstName}
            {' '}
            {student?.lastName}
          </h3>
          <div className="flex flex-wrap items-center gap-[5px]">
            <span className="flex items-center gap-[3px] px-[6px] py-[3px] rounded-[5px] bg-[#34C759] text-white text-[10px] font-semibold leading-[14px] max-w-[160px] truncate">
              <Image
                src="/assets/icons/lmsWhite.svg"
                alt=""
                preview={false}
                className="!w-[13px] !h-[13px] flex-shrink-0"
              />
              <span className="truncate">
                {data?.slot === 'DEMO'
                  ? data?.demoCourse?.title
                  : (data?.courses?.title ?? data?.mushafCourse?.title)}
              </span>
            </span>

            <span
              className="flex items-center gap-[3px] px-[6px] py-[3px] rounded-[5px] text-white text-[10px] font-semibold leading-[14px] max-w-[120px] truncate"
              style={{ backgroundColor: bgColor }}
            >
              <Image
                src="/assets/icons/lmsWhite.svg"
                alt=""
                preview={false}
                className="!w-[13px] !h-[13px] flex-shrink-0"
              />
              <span className="truncate">
                {data?.slot?.replaceAll('_', ' ')}
              </span>
            </span>
          </div>
        </div>
        <div className="flex-shrink-0 bg-[#FF6633] text-white px-[8px] py-[5px] rounded-md flex items-center gap-[4px]">
          <Image
            src="/assets/icons/calendarIcon.svg"
            alt=""
            preview={false}
            className="!w-[14px] !h-[14px] flex-shrink-0 pb-[1px]"
          />
          <span className="text-[10px] !leading-[12px] font-semibold whitespace-nowrap">
            {slotStart.format('DD MMM YYYY')}
            {', '}
            {slotStart.format('hh:mm A')}
            {' – '}
            {slotEnd.format('hh:mm A')}
          </span>
        </div>
      </div>
      <p className="text-[12px] mobile:text-[11px] font-normal !leading-[16px] text-black truncate px-[2px]">
        {data.slot !== 'DEMO' ? data?.Lesson?.title : data?.demoCourse?.title}
      </p>

      {/* Mushaf stats */}
      {isMushaf && (
        <div className="flex flex-wrap items-center gap-x-[12px] gap-y-[6px] px-[2px]">
          <div className="flex items-center gap-[4px]">
            <Image src="/assets/icons/surah-compl.svg" alt="" preview={false} className="!w-[13px] !h-[13px]" />
            <span className="text-[11px] leading-[14px] font-normal text-black whitespace-nowrap">
              {mushafProgress?.completedChapters || 0}
              {' '}
              Surahs
            </span>
          </div>
          <div className="flex items-center gap-[4px]">
            <Image src="/assets/icons/ayah-read.svg" alt="" preview={false} className="!w-[13px] !h-[13px]" />
            <span className="text-[11px] leading-[14px] font-normal text-black whitespace-nowrap">
              {mushafProgress?.completedVerses || 0}
              {' '}
              Ayahs
            </span>
          </div>
          <div className="flex items-center gap-[4px]">
            <Image src="/assets/icons/page.svg" alt="" preview={false} className="!w-[13px] !h-[13px]" />
            <span className="text-[11px] leading-[14px] font-normal text-black whitespace-nowrap">
              {mushafProgress?.completedJuzs || 0}
              {' '}
              Juz
            </span>
          </div>
        </div>
      )}

      {/* Stats */}
      {!isMushaf && (data.slot !== 'DEMO' ? (
        <div className="flex flex-wrap items-center gap-x-[12px] gap-y-[6px] px-[2px]">
          <div className="flex items-center gap-[4px]">
            <Progress type="circle" percent={percent} size={18} />
            <span className="text-[11px] leading-[14px] font-normal text-black whitespace-nowrap">
              {completed}
              /
              {total}
              {' '}
              Slides
            </span>
          </div>
          <div className="flex items-center gap-[4px]">
            <Image src="/assets/icons/unit.svg" alt="" preview={false} className="!w-[16px] !h-[16px]" />
            <span className="text-[11px] leading-[14px] font-normal text-black whitespace-nowrap">
              {progress?.completedUnits || 0}
              /
              {progress?.totalUnits || 0}
              {' '}
              Unit
            </span>
          </div>
          <div className="flex items-center gap-[4px]">
            <Image src="/assets/icons/lesson.svg" alt="" preview={false} className="!w-[16px] !h-[16px]" />
            <span className="text-[11px] leading-[14px] font-normal text-black whitespace-nowrap">
              {progress?.completedLessons || 0}
              /
              {progress?.totalLessons || 0}
              {' '}
              Lesson
            </span>
          </div>
          {progress?.totalQuizzes > 0 && (
            <div className="flex items-center gap-[4px]">
              <Image src="/assets/icons/quiz.svg" alt="" preview={false} className="!w-[16px] !h-[16px]" />
              <span className="text-[11px] leading-[14px] font-normal text-black whitespace-nowrap">
                {progress?.attemptedQuizzes || 0}
                /
                {progress?.totalQuizzes || 0}
                {' '}
                Quizzes
              </span>
            </div>
          )}
        </div>
      ) : (
        <div className="px-[2px] text-[12px] text-black">{data?.Assessment?.title}</div>
      ))}
      {userRole === 'TEACHER' && data?.startSession && (
        <div className="flex justify-end pt-[2px]">
          <StartSessionBtn slotData={data} />
        </div>
      )}
    </div>
  );
}

export default UpcomingSessionCard;
