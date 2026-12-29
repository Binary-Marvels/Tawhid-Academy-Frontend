/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable react/no-array-index-key */
import { Image } from 'antd';
import moment from 'moment-timezone';
import React from 'react';

export default function TeacherLessonInfoCard({ slot }: { slot: any }) {
  const currentAttempt = slot?.LessonAttempt?.filter((a: any) => a?.isCompleted === false)?.pop()
    ?? slot?.LessonAttempt?.[slot?.LessonAttempt?.length - 1];

  const data = [
    {
      icon: '/assets/icons/subject_2.svg',
      label: 'Subject Name',
      width: 14,
      height: 16,
      value: currentAttempt?.CourseEnrollment?.Course?.Subject?.title || '---',
    },
    {
      icon: '/assets/icons/courseNew.svg',
      label: 'Course Name',
      width: 20,
      height: 18,
      value: currentAttempt?.CourseEnrollment?.Course?.title || '---',
    },
    {
      icon: '/assets/icons/unitOrange.svg',
      label: `${'Unit Name'} (${currentAttempt?.Unit?.UnitSequence ? currentAttempt?.Unit?.UnitSequence[0]?.sequence : '--'})`,
      width: 12,
      height: 14,
      value: currentAttempt?.Unit?.title || '---',
    },
    {
      icon: '/assets/icons/lessonBlue.svg',
      width: 15,
      height: 12,
      label: 'Lesson Name',
      value: currentAttempt?.Lesson?.title || '---',
    },
    {
      icon: '/assets/icons/quizOrange.svg',
      width: 16,
      height: 14,
      label: 'Previous Quiz Result',
      value: `${slot?.QuizMarks?.obtainedMarks || 0} / ${slot?.QuizMarks?.totalMarks || 0} Marks`,
    },
    {
      icon: '/assets/icons/sessionIcon.svg',
      width: 18,
      height: 16,
      label: 'Session',
      value: `${moment(slot?.addTimeStart).format('hh:mm A')} - ${moment(slot?.addTimeEnd).format(
        'hh:mm A',
      )}`,
    },
  ];

  return (
    <div className="w-full flex items-center flex-wrap minTabletlg:justify-start justify-center gap-[15px]">
      {data?.map((item, i: any) => (
        <div
          key={i}
          className="min-w-[180px] !w-[220px] rounded-[10px] border-[1px] border-solid border-[#D5D5D5] bg-[#F5F6F8] py-[12px] flex items-start"
        >
          <div className="flex gap-1">
            <div className="flex-shrink-0">
              <div className="pl-2 w-6 h-4 sm:w-7 sm:h-7 md:w-8 md:h-8 flex items-center justify-center">
                <Image
                  src={item?.icon}
                  alt={item?.label}
                  width={item?.width}
                  height={item?.height}
                  preview={false}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'contain',
                  }}
                />
              </div>
            </div>
            <div className="w-full flex gap-2 flex-col">
              <p className="font-normal text-[15px] tabletlg:text-[13px] leading-[18px] tabletlg:leading-[15px] truncate w-full text-start">
                {item?.label}
              </p>
              <p
                className="font-medium text-[14px] tabletlg:text-[12px] leading-[16px] tabletlg:leading-[13px] w-[170px] tabletlg:w-[120px] mobile:w-[100px] overflow-hidden whitespace-nowrap text-ellipsis text-start"
                title={item?.value}
              >
                {item?.value}
              </p>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}
