/* eslint-disable max-len */
/* eslint-disable react/require-default-props */
import {
 Button, Col, Empty, Image, Row, Tabs, TabsProps,
} from 'antd';
import React from 'react';
import { useRouter } from 'next/router';
import { generateLessonWidgets, WidgetData } from '../../../utils/DetailTabWidgets';
import VideoSection from '../../GeneralInfo/VideoSection/VideoSection';
import DocumentList from '../../GeneralInfo/DocumentList/DocumentList';
import TeacherNotes from '../../GeneralInfo/TeacherNotes/TeacherNotes';
import QuizSection from '../../GeneralInfo/QuizSection/QuizSection';
import SlideDeck from '../../GeneralInfo/SlideDeck/SlideDeck';
import CompletedSlides from './CompletedSlides';
import StudentProgress from './StudentProgress';
import AssessmentScore from '../../GeneralInfo/TeacherSession/AssessmentScore';
import SessionActionButtons from '../../GeneralInfo/TeacherSession/SessionActionButtons';
import DuaTabView from '../../Dua/DuaTabView/DuaTabView';
import KalmaTabView from '../../Kalma/KalmaTabView/KalmaTabView';
import ActivityTabView from '../../Activity/ActivityTabView/ActivityTabView';
import ActivityCard from '../../Activity/ActivityCard/ActivityCard';
import MushafTabView from '../../Mushaf/MushafTabView';
import MushafStudentProgress from '../../Mushaf/StudentProgress/MushafStudentProgress';
import BookmarksTab from '../../Mushaf/StudentProgress/BookmarksTab';
import { MushafSidebarTab } from '../../../interface/mushaf.interface';
import useMushafStore from '../../../store/mushafStore';

function LessonViewTabs({
  lessonData,
  teacherView = false,
  lessonAttemptId,
  refetch,
  studentLessonProgress,
  slotType,
  activeTab,
  setActiveTab,
  assessmentAttempt,
  slotData,
  isSlotLoading,
  setNextLesson,
  setPrevLesson,
  ids,
  student,
  currentLessonId,
  containerRef,
  slotId,
  setLessonId,
  isMushaf = false,
  enrollmentId = null,
  onMushafSidebarTabChange,
}: {
  lessonData: any;
  assessmentAttempt?: any;
  lessonAttemptId?: any;
  teacherView?: boolean;
  studentLessonProgress?: any;
  slotType?: string;
  activeTab?: string;
  slotData?: any;
  isSlotLoading?: any;
  setNextLesson?: any;
  setPrevLesson?: any;
  ids?: any;
  student?: any;
  currentLessonId?: any;
  containerRef?: any;
  slotId?: any;
  setActiveTab?: (key: string) => void;
  refetch?: () => void;
  setLessonId?: (value: number) => void;
  isMushaf?: boolean;
  enrollmentId?: number | null;
  onMushafSidebarTabChange?: (tab: MushafSidebarTab) => void;
}) {
  const router = useRouter();
  const raw = localStorage.getItem('toheeda-academy') as any;
  const parsedDataUser = JSON.parse(raw);
  const userRole = parsedDataUser?.User?.role;
  const widgetData: WidgetData = {
    timeDuration: lessonData?.data?.timeDuration,
    documentCount: lessonData?.data?._count?.Document,
    studentNotesCount: lessonData?.data?._count?.StudentNotes,
    quizCount: lessonData?.data?._count?.Quiz,
    unitCount: lessonData?.data?._count?.Unit,
    difficulty: lessonData?.data?.difficulty,
    activities: lessonData?.data?._count?.ActivitySequence,
  };

  const lessonActivity = lessonData?.data?.ActivitySequence;
  const isDemo = slotType === 'DEMO';

  const widgets = generateLessonWidgets(widgetData);

  const mushafTab = {
    key: '1',
    label: 'Mushaf',
    children: (
      <MushafTabView
        onSidebarTabChange={onMushafSidebarTabChange}
        mushafProgress={slotData?.slot?.MushafProgress}
        enrollmentId={slotData?.slot?.enrollmentId}
        bookmarkedVerses={slotData?.slot?.BookMarkedVerses}
        // verses recited in a teacher's session are recorded as read
        slotId={teacherView ? Number(slotId) || undefined : undefined}
      />
    ),
  };

  // a bookmarked verse clicked in the bookmarks tab opens in the mushaf tab
  const setGoToVerseKey = useMushafStore((state) => state.setGoToVerseKey);
  const openMushafVerse = (verseKey: string) => {
    setGoToVerseKey(verseKey);
    setActiveTab?.('1');
  };

  const items: TabsProps['items'] = [
    isMushaf ? mushafTab : {
      key: '1',
      label: teacherView ? 'Slide Deck' : 'Details',
      children: (
        <Row gutter={[12, 12]}>
          {widgets?.map(
            (item: any) => !teacherView && (
            <Col xxl={6} xl={6} lg={6} md={8} sm={8} xs={12} key={item?.id}>
              <div className="flex items-center gap-2">
                <Image
                  src={item?.image}
                  alt=""
                  preview={false}
                  className="!h-[25px] !w-[25px] rounded-[5px]"
                />
                <h3
                  className="text-[#575759] text-[14px] font-normal"
                      // eslint-disable-next-line react/no-danger
                  dangerouslySetInnerHTML={{
                        __html: item?.title
                          ?.toLowerCase()
                          .replace(/\b\w/g, (char: string) => char.toUpperCase()),
                      }}
                />
              </div>
            </Col>
              ),
          )}
          <Col xxl={24} xl={24} lg={24} md={24} sm={24} xs={24}>
            {!teacherView && (
              <div className="justify-start flex items-center my-4 ">
                <p className="text-text_color text-[16px] font-[600] leading-[20px]">Slide Deck</p>
              </div>
            )}
            {lessonData?.data?.slideDeck
            || lessonData?.data?.Slides?.url
            || lessonData?.data?.DemoCourseSlides?.url ? (
              <div className={`w-full h-fit ${slotType === 'DEMO' && 'pb-8'}`}>
                {slotType !== 'DEMO' ? (
                  <SlideDeck
                    // mimeType={lessonData?.data?.Slides?.mimeType}
                    slideDeckUrl={
                      lessonData?.data?.slideDeck
                        ? lessonData?.data?.slideDeck
                        : `${process.env.NEXT_PUBLIC_BACKEND_URL}/${lessonData?.data?.Slides?.url}`
                    }
                    noOfSlides={lessonData?.data?.noOfSlides}
                  />
                ) : (
                  <SlideDeck
                    // mimeType={lessonData?.data?.DemoCourseSlides?.mimeType}
                    slideDeckUrl={
                      lessonData?.data?.slideDeck
                        ? lessonData?.data?.slideDeck
                        : `${process.env.NEXT_PUBLIC_BACKEND_URL}/${lessonData?.data?.DemoCourseSlides?.url}`
                    }
                    noOfSlides={lessonData?.data?.noOfSlides}
                  />
                )}
                {slotType !== 'DEMO' && teacherView && (
                  <CompletedSlides
                    demoId={lessonData?.data?.id}
                    isDemo={slotType === 'DEMO'}
                    lessonAttemptId={lessonData?.lessonAttemptId}
                    completedSlides={lessonData?.completedSlides ?? 0}
                    noOfSlides={lessonData?.noOfSlides}
                    refetch={refetch}
                    slotData={slotData}
                    lessonData={lessonData}
                    isSlotLoading={isSlotLoading}
                    setNextLesson={setNextLesson}
                    setPrevLesson={setPrevLesson}
                    ids={ids}
                    student={student}
                    currentLessonId={currentLessonId}
                    containerRef={containerRef}
                    slotId={slotId}
                    setLessonId={setLessonId}
                  />
                )}
              </div>
            ) : (
              <div className="flex justify-center items-center flex-col gap-3 mb-5">
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Slide Deck Found!" />
                <div className="gap-[15px] h-full w-full flex justify-start items-center maxTabletlg:flex-wrap">
                  <SessionActionButtons
                    quizData={
                      slotData?.slot?.LessonAttempt?.filter((a: any) => !a?.isCompleted)?.pop()
                        ?.QuizAttempt || slotData?.slot?.LessonAttempt?.at(-1)?.QuizAttempt
                    }
                    completedSlides={lessonData?.completedSlides ?? 0}
                    noOfSlides={lessonData?.noOfSlides}
                    isLoading={isSlotLoading}
                    currentUnitId={ids?.unitId}
                    setNextLesson={setNextLesson}
                    setPrevLesson={setPrevLesson}
                    isNextLesson={slotData?.slot.isNextLesson}
                    isPreviousLesson={slotData?.slot?.isPreviousLesson}
                    prevLoading={isSlotLoading}
                    lessonId={
                      slotData?.slot?.LessonAttempt?.filter((a: any) => !a?.isCompleted)?.pop()
                        ?.Lesson?.id ?? null
                    }
                    isCompleted={
                      slotData?.slot?.LessonAttempt?.filter((a: any) => !a?.isCompleted)?.pop()
                        ?.isCompleted
                      ?? slotData?.slot?.LessonAttempt?.at(-1)?.isCompleted
                      ?? false
                    }
                    studentId={student?.id}
                    courseId={slotData?.slot?.courseId}
                    refetch={refetch}
                    isDummy={slotData?.slot?.LessonAttempt?.[0]?.isDummy}
                    currentLessonId={currentLessonId}
                    containerRef={containerRef}
                    slotId={slotId}
                    ids={ids}
                  />
                </div>
              </div>
            )}
          </Col>
        </Row>
      ),
    },
    // also in demos, where the teacher can show them but nothing is recorded (viewOnly)
    ...(teacherView
      ? [
          {
            key: 'duas',
            label: "Dua's",
            children: (
              <DuaTabView
                lessonAttemptId={lessonAttemptId}
                slotId={isMushaf ? slotId : undefined}
                studentId={student?.Student?.id}
                refetch={refetch}
                viewOnly={isDemo}
              />
            ),
          },
          {
            key: 'kalmas',
            label: "Kalma's",
            children: (
              <KalmaTabView
                lessonAttemptId={lessonAttemptId}
                slotId={isMushaf ? slotId : undefined}
                studentId={student?.Student?.id}
                refetch={refetch}
                viewOnly={isDemo}
              />
            ),
          },
        ]
      : []),
    ...(userRole !== 'STUDENT'
      ? [
          {
            key: '2',
            label: 'Teacher Notes',
            children: <TeacherNotes content={lessonData?.data?.teacherNotes} />,
          },
        ]
      : []),
    ...(!teacherView
      ? [
          {
            key: '3',
            label: 'Student Notes',
            children: <DocumentList documents={lessonData?.data?.StudentNotes} />,
          },
        ]
      : []),
    ...(!teacherView
      ? [
          {
            key: '4',
            label: 'Video',
            children: <VideoSection videoUrl={lessonData?.data?.LessonVideo?.url} />,
          },
        ]
      : []),
    ...(!teacherView && slotType !== 'DEMO'
      ? [
          {
            key: 'activities',
            label: 'Activities',
            children: (
              <div className="p-4 min-h-[calc(100vh-618px)]">
                {(userRole === 'ADMIN' || userRole === 'LMS_MANAGER') && (
                  <div className="flex flex-wrap mobile:flex-col w-full items-center justify-end gap-2 mb-4">
                    <Button
                      className="!bg-primary_color hover:!bg-primary_color !text-white !py-2 !px-4 !rounded-[20px] border-transparent flex items-center !h-[40px] mobile:w-full min-w-[133px] justify-center font-bold !leading-[20px] !text-[12px] shrink-0"
                      onClick={() => router.push({
                          pathname: '/activities/add-activity',
                          query: {
                            lessonId: lessonData?.data?.id,
                            lessonTitle: lessonData?.data?.title,
                          },
                        })}
                    >
                      Add New Activity
                    </Button>
                  </div>
                )}
                <div className="flex w-full h-full justify-start items-start flex-wrap gap-[20px]">
                  {lessonActivity?.map((item: any) => (
                    <ActivityCard card={item?.Activity} key={item.id} />
                  ))}
                </div>
              </div>
            ),
          },
        ]
      : []),
    // in a demo: the activities of the course the demo course is linked to, view only
    // (a demo has no lesson; lessonData is the DemoCourse)
    ...(teacherView && !isMushaf
      ? [
          {
            key: 'activities',
            label: 'Activities',
            children: (
              <ActivityTabView
                studentId={student?.Student?.id}
                lessonId={isDemo ? undefined : lessonData?.data?.id}
                lessonAttemptId={lessonAttemptId}
                viewOnly={isDemo}
                demoCourseId={isDemo ? slotData?.slot?.DemoCourse?.id : undefined}
              />
            ),
          },
        ]
      : []),
    ...(!isMushaf
      ? [
          {
            key: '5',
            label: 'Documents',
            children: <DocumentList documents={lessonData?.data?.Document} />,
          },
        ]
      : []),
    ...(teacherView && slotType !== 'DEMO'
      ? [
          {
            key: '6',
            label: 'Student Progress',
            children: isMushaf
              ? <MushafStudentProgress onOpenMushaf={() => setActiveTab?.('1')} studentId={student?.Student?.id} />
              : <StudentProgress data={studentLessonProgress} />,
          },
        ]
      : []),
    ...(teacherView && slotType !== 'DEMO' && isMushaf
      ? [
          {
            key: 'bookmarks',
            label: 'Bookmarks',
            children: <BookmarksTab onOpenVerse={openMushafVerse} enrollmentId={enrollmentId} />,
          },
        ]
      : []),
    ...(teacherView && slotType === 'DEMO'
      ? [
          {
            key: '7',
            label: 'Assessment Form',
            children: slotType === 'DEMO' && assessmentAttempt && (
              <AssessmentScore
                data={assessmentAttempt}
                refetch={refetch}
                setActiveTab={setActiveTab}
              />
            ),
          },
        ]
      : []),
    ...(!teacherView
      ? [
          ...(userRole !== 'STUDENT'
            ? [
                {
                  key: '8',
                  label: 'Quizzes',
                  children: <QuizSection />,
                },
              ]
            : []),
        ]
      : []),
    //   ...(teacherView
    // ? [
    // {
    //   key: '5',
    //   label: 'Assessment Form',
    //   children: <AssessmentForm />,
    // }]
    // : []),
  ];
  return (
    <div className="mt-[25px]">
      <Tabs
        activeKey={activeTab}
        onChange={(key) => {
          // leaving a tab stops any mushaf / bookmark audio playing in it
          useMushafStore.getState().stopAudio();
          setActiveTab?.(key);
        }}
        items={items}
        className="tabs_lms"
      />
    </div>
  );
}

export default LessonViewTabs;
