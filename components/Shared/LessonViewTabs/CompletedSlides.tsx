/* eslint-disable react/require-default-props */
import React from 'react';
import SessionActionButtons from '../../GeneralInfo/TeacherSession/SessionActionButtons';

export default function CompletedSlides({
  lessonAttemptId,
  demoId,
  isDemo,
  completedSlides,
  refetch,
  noOfSlides,
  slotData,
  lessonData,
  isSlotLoading,
  setNextLesson,
  setPrevLesson,
  ids,
  student,
  currentLessonId,
  containerRef,
  slotId,
  setLessonId,
}: {
  lessonAttemptId: number | null | undefined;
  demoId: number | null | undefined;
  isDemo: boolean;
  completedSlides: number | null | undefined;
  noOfSlides: number | null | undefined;
  slotData: any;
  isSlotLoading: any;
  lessonData: any;
  setNextLesson: any;
  setPrevLesson: any;
  ids: any;
  student: any;
  currentLessonId: any;
  containerRef: any;
  slotId: any;
  refetch?: () => void;
  setLessonId?: (value: number) => void;
}) {
  return (
    <div className="w-full my-[30px] flex flex-col gap-[18px]">
      <h1 className="text-[14px] leading-[22px] font-[600]">
        Slides Completed (
        {completedSlides ?? 0}
        /
        {noOfSlides ?? 0}
        )
      </h1>
      <div className="gap-[15px] h-full w-full flex flex-wrap justify-start items-start    ">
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
              slotData?.slot?.LessonAttempt?.filter((a: any) => !a?.isCompleted)?.pop()?.Lesson
                ?.id ?? null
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
          setLessonId={setLessonId}
          ids={ids}
          isDemo={isDemo}
          lessonAttemptId={lessonAttemptId}
          demoId={demoId}
        />
      </div>
    </div>
  );
}
