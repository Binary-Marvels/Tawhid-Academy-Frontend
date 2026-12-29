/* eslint-disable max-len */
import React from 'react';
import { Image, Spin } from 'antd';
import dayjs from 'dayjs';
import { InfoCircleFilled, StarFilled } from '@ant-design/icons';
import { useStore } from '../../store/store';
import useWindowSize from '../../hooks/windowDimensions';
import nameInitial from '../../utils/nameInitial';

interface StatTileProps {
  icon: string;
  iconBg: string;
  completed: number;
  total: number;
  label: string;
}

function StatTile({
 icon, iconBg, completed, total, label,
}: StatTileProps) {
  return (
    <div className="flex items-center gap-[24px] mobilelg:gap-[14px] min-w-0">
      <div
        className="flex items-center justify-center w-[45px] h-[45px] rounded-full shrink-0"
        style={{ backgroundColor: iconBg }}
      >
        <Image src={icon} alt="" preview={false} className="!w-[28px] !h-[28px]" />
      </div>
      <div className="flex flex-col gap-[5px] min-w-0">
        <span className="font-roboto font-medium text-[25px] leading-[27px] text-black whitespace-nowrap">
          {completed}
          {' / '}
          {total}
        </span>
        <span className="font-roboto font-medium text-[16px] leading-[16px] text-black">
          {label}
        </span>
      </div>
    </div>
  );
}

function getStatColumns(viewportWidth: number) {
  if (viewportWidth >= 1402) return 4;
  if (viewportWidth >= 698) return 3;
  if (viewportWidth >= 464) return 2;
  return 1;
}

const INFO_ROW_STACK_VIEWPORT = 440;

interface TodaySessionProps {
  session?: any;
  loading?: boolean;
}

function TodaySession({ session, loading }: TodaySessionProps) {
  const { width } = useWindowSize();
  const selectedTimezone = useStore((state: any) => state.selectedTimezone);
  const currentComputerTimezone = useStore((state: any) => state.currentComputerTimezone);
  const effectiveTimezone = selectedTimezone || currentComputerTimezone;
  const statColumns = getStatColumns(width);
  const isInfoRowNarrow = width > 0 && width < INFO_ROW_STACK_VIEWPORT;

  const isDemo = session?.slot === 'DEMO';
  const isMushaf = !!session?.mushafCourse;
  const mushafProgress = session?.MushafProgress;
  // mushaf: where the student is reading, e.g. "Surah Al-Fatihah - Ayah 7"
  const mushafPosition = mushafProgress?.currentChapter
    ? [
      `Surah ${mushafProgress.currentChapter}`,
      mushafProgress?.currentVerseKey && `Ayah ${String(mushafProgress.currentVerseKey).split(':')[1]}`,
    ].filter(Boolean).join(' - ')
    : 'Not started yet';
  const pick = (demo: any, mushaf: any, course: any) => {
    if (isDemo) return demo;
    return isMushaf ? mushaf : course;
  };
  const courseTitle = pick(
    session?.demoCourse?.title,
    session?.mushafCourse?.title,
    session?.courses?.title,
  );
  const lessonTitle = pick(session?.Assessment?.title, mushafPosition, session?.Lesson?.title);
  const teacher = session?.TeacherProfile?.Teacher;
  const teacherName = [teacher?.firstName, teacher?.lastName].filter(Boolean).join(' ')
    || session?.teacher;
  const sessionDate = session?.slotStartTime
    ? dayjs(session.slotStartTime).tz(effectiveTimezone).format('dddd, DD MMMM YYYY')
    : '';

  // teacher rating
  const ratings = session?.TeacherProfile?.ReceivedRatings ?? [];
  const ratingValues = ratings.flatMap(
    (r: any) => r?.RatingAnswers?.map((ra: any) => ra?.value) ?? [],
  );
  const avgRating = ratingValues.length
    ? Number(
        (ratingValues.reduce((sum: number, v: number) => sum + v, 0) / ratingValues.length).toFixed(
          1,
        ),
      )
    : 0;
  const reviewsCount = ratings.length ?? 0;

  // mushaf sessions: quran reading progress instead of slides / units / lessons / quizzes
  const mushafTiles: StatTileProps[] = [
    {
      icon: '/assets/icons/ayah-read.svg',
      iconBg: '#1589721A',
      completed: mushafProgress?.completedVerses || 0,
      total: 6236,
      label: 'Ayahs Read',
    },
    {
      icon: '/assets/icons/surah-compl.svg',
      iconBg: '#F790291A',
      completed: mushafProgress?.completedChapters || 0,
      total: 114,
      label: 'Surahs Completed',
    },
    {
      icon: '/assets/icons/book-open.svg',
      iconBg: '#00C7BE1A',
      completed: mushafProgress?.completedJuzs || 0,
      total: 30,
      label: 'Juz Completed',
    },
    {
      icon: '/assets/icons/page.svg',
      iconBg: '#A55FEF1A',
      completed: mushafProgress?.completedPages || 0,
      total: 604,
      label: 'Pages Completed',
    },
  ];

  const lessonTiles: StatTileProps[] = [
    {
      icon: '/assets/icons/slide_deck.svg',
      iconBg: '#A55FEF1A',
      completed: session?.LessonProgress?.completedSlides || 0,
      total: session?.LessonProgress?.totalSlides || 0,
      label: 'Slides Completed',
    },
    {
      icon: '/assets/icons/unit.svg',
      iconBg: '#F790291A',
      completed: session?.progress?.completedUnits || 0,
      total: session?.progress?.totalUnits || 0,
      label: 'Units Completed',
    },
    {
      icon: '/assets/icons/lesson.svg',
      iconBg: '#00C7BE1A',
      completed: session?.progress?.completedLessons || 0,
      total: session?.progress?.totalLessons || 0,
      label: 'Lessons Completed',
    },
    {
      icon: '/assets/icons/quiz.svg',
      iconBg: '#FF66331A',
      completed: session?.progress?.attemptedQuizzes || 0,
      total: session?.progress?.totalQuizzes || 0,
      label: 'Quizzes Completed',
    },
  ];

  const statTiles = isMushaf ? mushafTiles : lessonTiles;

  if (loading) {
    return (
      <div
        className="flex flex-col gap-[15px] w-full bg-white rounded-[10px] p-[15px]"
        style={{ border: '1px solid #8E8E9333' }}
      >
        <span className="font-roboto font-medium text-[16px] leading-[16px] text-black">
          Today Session
        </span>
        <div className="flex items-center justify-center py-[40px]">
          <Spin />
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <div
        className="flex flex-col justify-center items-center w-full bg-white rounded-[10px]"
        style={{
          border: '1px solid rgba(142, 142, 147, 0.2)',
          padding: '20px 25px',
          gap: 10,
        }}
      >
        <div className="flex flex-col items-start w-full" style={{ gap: 24 }}>
          {/* Badge: No Session Today */}
          <div
            className="flex flex-row items-center justify-center"
            style={{
              padding: '12px 42px',
              gap: 10,
              background: 'rgba(134, 134, 134, 0.05)',
              border: '1px solid #868686',
              borderRadius: 5,
            }}
          >
            <div className="flex flex-row items-center" style={{ gap: 5 }}>
              <InfoCircleFilled style={{ color: '#868686', fontSize: 15 }} />
              <span
                className="font-roboto whitespace-nowrap"
                style={{
                  fontWeight: 400,
                  fontSize: 16,
                  lineHeight: '12px',
                  color: '#868686',
                }}
              >
                No Session Today
              </span>
            </div>
          </div>

          {/* Description */}
          <div className="flex flex-row items-center w-full" style={{ opacity: 0.5 }}>
            <span
              className="font-roboto"
              style={{
                fontWeight: 400,
                fontSize: 16,
                lineHeight: '23px',
                color: '#000000',
              }}
            >
              Feel free to review past materials or explore this lesson at your own pace without
              affecting your progress.
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="flex flex-col gap-[15px] w-full bg-white rounded-[10px] p-[15px]"
      style={{ border: '1px solid #8E8E9333' }}
    >
      <span className="font-roboto font-medium text-[16px] leading-[16px] text-black">
        Today Session
      </span>

      {/* Session info card */}
      <div
        className="flex flex-wrap w-full rounded-[10px] overflow-hidden"
        style={{ border: '1px solid #86868633' }}
      >
        {/* Zoom / time block */}
        <div
          className="flex flex-col items-center justify-center gap-[19px] mobilelg:gap-[12px] flex-1 basis-[220px] px-[30px] py-[26px] mobilelg:px-[16px] mobilelg:py-[16px]"
          style={{ backgroundColor: '#1161FD26' }}
        >
          <Image
            src="/assets/images/zoom.svg"
            alt="zoom"
            preview={false}
            className="!w-[60px] !h-[60px]"
          />
          <div className="flex flex-col items-center gap-[10px]">
            <span className="font-roboto font-semibold text-[16px] leading-[18px] text-black whitespace-nowrap">
              {session?.time}
            </span>
            <span className="font-roboto font-normal text-[14px] leading-[12px] text-black whitespace-nowrap">
              {sessionDate}
            </span>
          </div>
        </div>

        {/* Lesson + Teacher info */}
        <div
          className="flex flex-[2] basis-[320px] min-w-0 justify-between"
          style={{
            flexDirection: isInfoRowNarrow ? 'column' : 'row',
            alignItems: isInfoRowNarrow ? 'flex-start' : 'center',
            padding: isInfoRowNarrow ? 16 : 20,
            gap: isInfoRowNarrow ? 16 : 20,
          }}
        >
          <div
            className="flex flex-col min-w-0"
            style={{
              gap: isInfoRowNarrow ? 10 : 18,
              flex: isInfoRowNarrow ? 'none' : '1 1 200px',
              width: isInfoRowNarrow ? '100%' : undefined,
            }}
          >
            <h3 className="font-roboto font-semibold text-[22px] leading-[26px] text-black truncate">
              {courseTitle}
            </h3>
            <p className="font-roboto font-normal text-[16px] leading-[20px] text-black truncate">
              {lessonTitle}
            </p>
          </div>

          <div
            className="flex flex-col gap-[5px] min-w-0 items-end mobile:items-start"
            style={{
              flex: isInfoRowNarrow ? 'none' : '1 1 auto',
              width: isInfoRowNarrow ? '100%' : 'auto',
            }}
          >
            <div>
              <span className="font-roboto font-normal text-[12px] leading-[12px] text-black">
                Teacher Name
              </span>
              <div className="flex items-center gap-[8px]">
                <div
                  className="w-[55px] h-[55px] rounded-full overflow-hidden shrink-0"
                  style={{ border: '2px solid #FFFFFF' }}
                >
                  {teacher?.src ? (
                    <Image
                      src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${teacher?.src}`}
                      alt=""
                      preview={false}
                      className="w-full h-full object-cover"
                    />
                ) : (
                  <div className="w-full h-full flex justify-center items-center text-[20px] text-white font-bold bg-primary_color">
                    {nameInitial(teacher?.firstName, teacher?.lastName, teacherName)}
                  </div>
                )}
                </div>
                <div className="flex flex-col gap-[8px] min-w-0">
                  <span className="font-roboto font-medium text-[16px] leading-[20px] text-black truncate">
                    {teacherName}
                  </span>

                  {/* Rating */}
                  <div className="flex flex-row items-center gap-[3px]">
                    <StarFilled style={{ fontSize: 15, color: '#FBB540' }} />
                    <span
                      className="font-roboto font-normal text-[12px] leading-[14px] truncate"
                      style={{ color: '#202224' }}
                    >
                      {avgRating}
                      {' '}
                      (
                      {reviewsCount}
                      {' '}
                      Reviews)
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Progress stats */}
      <div
        className="grid w-full"
        style={{
          gridTemplateColumns: `repeat(${statColumns}, 1fr)`,
          columnGap: 24,
          rowGap: 20,
        }}
      >
        {statTiles.map((tile, index) => {
          const isLastOverall = index === statTiles.length - 1;
          const isLastInRow = index % statColumns === statColumns - 1;
          const showDivider = !isLastOverall && !isLastInRow;

          return (
            <div
              key={tile.label}
              className="min-w-0"
              style={{
                borderRight: showDivider ? '1px solid #8686861A' : 'none',
                paddingRight: showDivider ? 12 : 0,
              }}
            >
              <StatTile {...tile} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

TodaySession.defaultProps = { session: null, loading: false };

export default TodaySession;
