import React from 'react';
import { Image } from 'antd';
import dayjs from 'dayjs';
import { useStore } from '../../store/store';
import useWindowSize from '../../hooks/windowDimensions';
import slotColors from '../../utils/slotTypeColors';

export default function UpcomingSessions({ upcomingSlots }: { upcomingSlots: any }) {
  const { width } = useWindowSize();
  const selectedTimezone = useStore((state: any) => state?.selectedTimezone);

  return (
    <div className="flex flex-col items-start w-full" style={{ gap: 10 }}>
      {/* Header */}
      <div
        className="flex flex-row justify-between items-center w-full"
        style={{
          padding: '0px 5px',
          gap: 10,
          opacity: 0.8,
          height: 16,
        }}
      >
        <span className="text-[16px] font-medium text-black">Today&apos;s Sessions</span>
      </div>

      {/* Session Cards */}
      {Array.isArray(upcomingSlots) && upcomingSlots.length > 0 ? (
        upcomingSlots.map((session: any) => {
          const teacher = session?.TeacherProfile?.Teacher;
          const progress = session?.progress;
          const data = session;

          const status = data?.slot?.toUpperCase()?.trim() as keyof typeof slotColors;
          const bgColor = slotColors[status] || slotColors.DEFAULT;

          return (
            <div
              key={session?.slotId}
              className="border-[1px] border-solid border-[#8E8E93] rounded-[20px] shadow-md p-[10px] flex gap-[10px] w-full mx-auto"
            >
              {/* Avatar */}
              <div className="flex-shrink-0 flex justify-center items-start pt-[2px]">
                <div className="w-[50px] h-[50px] tabletlg:w-[45px] tabletlg:h-[45px] rounded-full overflow-hidden">
                  {teacher?.src ? (
                    <Image
                      src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${teacher?.src}`}
                      alt=""
                      width={width >= 992 ? 50 : 45}
                      height={width >= 992 ? 50 : 45}
                      className="object-cover w-full h-full"
                    />
                  ) : (
                    <div className="w-full h-full flex justify-center items-center text-[20px] text-white font-bold bg-primary_color">
                      {teacher?.firstName?.toUpperCase()?.charAt(0)}
                    </div>
                  )}
                </div>
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0 flex flex-col gap-[5px]">

                {/* Row 1: Name + Time badge */}
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-[15px] tabletlg:text-[13px] mobile:text-[13px] font-semibold text-black truncate">
                    {teacher?.firstName}
                    {' '}
                    {teacher?.lastName}
                  </h3>

                  {/* Time badge — always top right like example image */}
                  <div className="flex-shrink-0 bg-[#FF6633] text-white px-[8px] py-[4px] rounded-md flex items-center gap-[4px]">
                    <Image
                      src="/assets/icons/calendarIcon.svg"
                      alt=""
                      preview={false}
                      className="!w-[13px] !h-[13px] pb-[1px]"
                    />
                    <span className="text-[10px] !leading-[14px] font-semibold whitespace-nowrap">
                      {dayjs(data?.slotStartTime).tz(selectedTimezone).format('DD MMM YYYY')}
                      {', '}
                      {dayjs(data?.slotStartTime).tz(selectedTimezone).format('hh:mm A')}
                      {' - '}
                      {dayjs(data?.slotEndTime).tz(selectedTimezone).format('hh:mm A')}
                    </span>
                  </div>
                </div>

                {/* Row 2: Badges — !flex-row forces horizontal on all screens */}
                <div className="flex !flex-row flex-wrap items-center gap-[5px]">
                  <span className="px-[6px] py-[3px] rounded-[5px] bg-[#34C759] text-white text-[10px] font-semibold leading-[14px] max-w-[160px] truncate">
                    {data?.slot === 'DEMO' ? data?.demoCourse?.title : data?.courses?.title}
                  </span>
                  <span
                    className="px-[6px] py-[3px] rounded-[5px] text-white text-[10px] font-semibold leading-[14px] max-w-[120px] truncate"
                    style={{ backgroundColor: bgColor }}
                  >
                    {data?.slot?.replaceAll('_', ' ')}
                  </span>
                </div>

                {/* Row 3: Lesson title */}
                <p className="text-[12px] mobile:text-[11px] text-black truncate">
                  {data.slot !== 'DEMO' ? data?.Lesson?.title : data?.demoCourse?.title}
                </p>

                {/* Row 4: Progress stats — flex-wrap so never overflows */}
                {data.slot !== 'DEMO' ? (
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-black">
                    <div className="flex items-center gap-1">
                      <Image src="/assets/icons/unit.svg" alt="" width={14} height={14} style={{ display: 'block', flexShrink: 0 }} />
                      <span className="whitespace-nowrap">
                        {progress?.completedUnits || 0}
                        /
                        {progress?.totalUnits || 0}
                        {' '}
                        Units
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Image src="/assets/icons/lesson.svg" alt="" width={14} height={14} style={{ display: 'block', flexShrink: 0 }} />
                      <span className="whitespace-nowrap">
                        {progress?.completedLessons || 0}
                        /
                        {progress?.totalLessons || 0}
                        {' '}
                        Lessons
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Image src="/assets/icons/quiz.svg" alt="" width={14} height={14} style={{ display: 'block', flexShrink: 0 }} />
                      <span className="whitespace-nowrap">
                        {progress?.attemptedQuizzes || 0}
                        /
                        {progress?.totalQuizzes || 0}
                        {' '}
                        Quizzes
                      </span>
                    </div>
                  </div>
                ) : (
                  <div className="text-[12px] text-black">{data?.Assessment?.title}</div>
                )}
              </div>
            </div>
          );
        })
      ) : (
        <div className="text-[12px] text-gray-500">No upcoming sessions found</div>
      )}
    </div>
  );
}
