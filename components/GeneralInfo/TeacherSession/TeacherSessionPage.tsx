import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { useQuery } from 'react-query';
import LessonViewTabs from '../../Shared/LessonViewTabs/LessonViewTabs';
import SessionNotesSection from './SessionNotesSection';
import StudentDetails from './StudentDetails';
import TeacherSessionHeader from './TeacherSessionHeader';
import MushafSessionHeader from '../../Mushaf/MushafSessionHeader';
import StartLesson from './StartLesson';
import { getSlotById } from '../../../services/slot.utils';
import RetakeLesson from './RetakeLesson';
import { MushafSidebarTab } from '../../../interface/mushaf.interface';
// import NextSessionBtn from './NextSessionBtn';
import { customMessage as message } from '../../Shared/CustomMessage/CustomMessage';

export default function TeacherSessionPage({
  containerRef,
}: {
  containerRef: React.RefObject<HTMLDivElement>;
}) {
  const router = useRouter();
  const { id } = router.query;
  const slotId = Number(id);
  const [nextLesson, setNextLesson] = useState<any>({ lessonId: null, unitId: null });
  const [prevLesson, setPrevLesson] = useState<any>({ lessonId: null, unitId: null });
  const [lessonId, setLessonId] = useState<number | undefined>(undefined);
  const [lessonData, setLessonData] = useState<any>(null);
  const [ids, setIds] = useState({
    courseId: null,
    unitId: null,
    lessonId: null,
    lessonAttemptId: null,
    studentUserId: null,
  });
  const [activeTab, setActiveTab] = useState('1');
  const [mushafSidebarTab, setMushafSidebarTab] = useState<MushafSidebarTab>('Surah');

  const {
    data: slotData,
    refetch,
    isLoading: isSlotLoading,
  } = useQuery(
    ['get-slot-by-id', slotId, prevLesson, nextLesson, lessonId],
    () => getSlotById({
        slotId,
        previousLessonId: nextLesson?.lessonId ?? prevLesson?.lessonId,
        previousUnitId: nextLesson?.unitId ?? prevLesson?.unitId,
        previousLesson: !!prevLesson?.unitId,
        nextLesson: !!nextLesson?.unitId,
        lessonId,
      }),
    {
      onSuccess: (res) => {
        const attempts = res?.slot?.LessonAttempt ?? [];

        // Pick last incomplete attempt, otherwise last attempt
        // eslint-disable-next-line max-len
        const currentAttempt = attempts?.filter((a: any) => !a?.isCompleted)?.pop() || attempts?.at(-1);

        if (res?.slot?.slotType === 'DEMO') {
          setLessonData({
            data: res?.slot?.DemoCourse,
          });
        }
        if (!currentAttempt) return;

        setIds({
          courseId: res?.slot?.courseId,
          unitId: currentAttempt?.Unit?.id,
          lessonId: currentAttempt?.Lesson?.id,
          lessonAttemptId: currentAttempt?.id,
          studentUserId: res?.slot?.User?.find((user: any) => user?.role === 'STUDENT')?.id,
        });
        setLessonData({
          data: currentAttempt?.Lesson,
          lessonAttemptId: currentAttempt?.id,
          completedSlides: currentAttempt?.completedSlides,
          noOfSlides: currentAttempt?.Lesson?.noOfSlides,
        });
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      enabled: !!slotId,
      refetchOnWindowFocus: false,
    },
  );

  const student = slotData?.slot?.User?.find((user: any) => user?.role === 'STUDENT');
  // const teacher = slotData?.slot?.User?.find((user: any) => user?.role === 'TEACHER');

  // eslint-disable-next-line max-len
  const currentLessonId = slotData?.slot?.LessonAttempt?.filter((a: any) => !a?.isCompleted)?.pop()?.Lesson?.id
    ?? slotData?.slot?.LessonAttempt?.at(-1)?.Lesson?.id;
  // const currentLessonId = slotData?.slot?.LessonAttempt[0]?.Lesson?.id;
  const enrollmentId = slotData?.slot?.enrollmentId;
  const currentLesson = slotData?.slot?.LessonAttempt?.find((item: any) => !item?.isCompleted);
  const isMushaf = !!slotData?.slot?.mushafId;
  const showSessionDetails = !isMushaf
    || mushafSidebarTab === 'Surah'
    || mushafSidebarTab === 'Verse';

  return (
    <>
      {isMushaf ? (
        <MushafSessionHeader student={student} slotData={slotData} />
      ) : (
        <TeacherSessionHeader student={student} slotData={slotData} />
      )}
      {slotData?.slot?.slotType !== 'DEMO' ? (
        <LessonViewTabs
          lessonData={lessonData}
          lessonAttemptId={currentLesson?.id}
          slotType={slotData?.slot?.slotType}
          studentLessonProgress={slotData?.slot?.studentLessonProgress}
          teacherView
          isMushaf={isMushaf}
          enrollmentId={enrollmentId}
          onMushafSidebarTabChange={setMushafSidebarTab}
          refetch={refetch}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          slotData={slotData}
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
      ) : (
        <LessonViewTabs
          lessonData={lessonData}
          lessonAttemptId={currentLesson?.id}
          assessmentAttempt={slotData?.slot?.AssessmentAttempt}
          studentLessonProgress={slotData?.slot?.studentLessonProgress}
          slotType={slotData?.slot?.slotType}
          teacherView
          refetch={refetch}
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          slotData={slotData}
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
      {slotData?.slot?.retake && (
      <RetakeLesson
        // The lesson just completed (the last attempt), not the first one in the list:
        // the list starts with the lessons the student skipped, so retaking "the first"
        // started Lesson 1 and blocked the real next lesson.
        lessonId={currentLessonId}
        studentId={student?.id}
        slotId={slotData?.slot?.id}
        courseId={slotData?.slot?.courseId}
        refetch={refetch}
      />
      )}
      {slotData?.slot?.LessonAttempt?.[0]?.isDummy && (
        <StartLesson
          lessonId={slotData?.slot?.LessonAttempt[0]?.Lesson?.id}
          studentId={student?.id}
          slotId={slotData?.slot?.id}
          courseId={slotData?.slot?.courseId}
          refetch={refetch}
          disabledBtn={
            !(
              slotData?.slot?.isPreviousLesson
              && slotData?.slot?.isPreviousLesson?.lesson?.LessonAttempt?.every(
                (attempt: { isCompleted: boolean }) => attempt?.isCompleted,
              )
            )
          }
        />
      )}
      {activeTab === '1' && showSessionDetails && slotData?.slot?.slotType !== 'DEMO' && (
        <SessionNotesSection lessonAttemptId={ids?.lessonAttemptId} />
      )}
      {/* {activeTab === '1' && slotData?.slot?.slotType ===
       'DEMO' && slotData?.slot?.AssessmentAttempt &&
       <AssessmentScore data={slotData?.slot?.AssessmentAttempt} />} */}
      {/* {activeTab === '1' && slotData?.slot?.slotType !== 'DEMO' && (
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
            slotData?.slot?.LessonAttempt?.filter((a: any) => !a?.isCompleted)?.pop()?.Lesson?.id
            ?? null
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
        />
      )} */}
      {/* <div className="w-full flex justify-end items-center my-4">
        {activeTab === '1' && slotData?.slot?.slotType !== 'DEMO' && <NextSessionBtn />}
      </div> */}
      {activeTab === '1' && showSessionDetails && <StudentDetails />}
    </>
  );
}
