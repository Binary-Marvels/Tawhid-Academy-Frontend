import React from 'react';
import TeacherProfileCard from './TeacherProfileCard';
import TeacherCourseProgressCard from './TeacherCourseProgressCard';

export default function TeacherSessionHeader({
  student,
  slotData,
}: {
  student: any;
  slotData: any;
}) {
  return (
    <div className="w-full flex flex-col gap-[10px]">
      <TeacherProfileCard student={student} slotData={slotData} />
      {slotData?.slot?.slotType !== 'DEMO' && (
        <div
          className={`${student?.Student?.CourseEnrollment[0]?.Course?.Illustration?.url ? 'grid grid-cols-1 minTabletlg:grid-cols-2 gap-[10px]' : ''}`}
        >
          {student?.Student?.CourseEnrollment?.[0]?.Course?.Illustration?.url
            && student?.Student?.CourseEnrollment?.[0]?.id
              !== slotData?.slot?.courseProgress?.courseEnrollmentId && (
              <TeacherCourseProgressCard
                src={student?.Student?.CourseEnrollment?.[0]?.Course?.Illustration?.url}
                title={student?.Student?.CourseEnrollment?.[0]?.Course?.title}
                progress={100}
                completed
              />
            )}
          <TeacherCourseProgressCard
            title={slotData?.slot?.courseProgress?.title}
            progress={Number(slotData?.slot?.courseProgress?.progress)}
            completed={false}
            src={slotData?.slot?.courseProgress?.imageUrl}
          />
        </div>
      )}
    </div>
  );
}
