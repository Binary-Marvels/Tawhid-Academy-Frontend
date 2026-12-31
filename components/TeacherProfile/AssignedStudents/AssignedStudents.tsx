/* eslint-disable no-nested-ternary */
/* eslint-disable no-restricted-syntax */
/* eslint-disable consistent-return */
import { useRouter } from 'next/router';
import { Image, message, Spin } from 'antd';
import React, { useEffect, useState } from 'react';
import { useQuery } from 'react-query';
import { getStudentsByTeacherCourse } from '../../../services/students';

function AssignedStudents({ selectedTeacher }: { selectedTeacher: number | null | undefined }) {
  const [calWidth, setCalWidth] = useState<number>(100);
  const router = useRouter();

  // a mushaf's id is "mushaf-<id>"
  const handleCourseClick = (courseId: number | string) => {
    router.push(`/teacher-students?userId=${selectedTeacher}&courseId=${courseId}`);
  };

  const { data: getDataCourseStudents, isLoading } = useQuery(
    ['get-students-by-teacher-course', selectedTeacher],
    () => getStudentsByTeacherCourse({
      userId: selectedTeacher,
    }),
    {
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      enabled: !!selectedTeacher,
    },
  );

  useEffect(() => {
    const divWidth = document.getElementById('divWidth');

    if (divWidth instanceof Element) {
      const resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width } = entry.contentRect;
          setCalWidth(width);
        }
      });

      resizeObserver.observe(divWidth);

      // cleanup
      return () => {
        resizeObserver.disconnect();
      };
    }
  }, []);
  // hello world
  // eslint-disable-next-line react/no-unstable-nested-components
  function AvatarGroup({ enrollment }: { enrollment: any[] }) {
    const MAX_VISIBLE = calWidth >= 1200 ? 15 : calWidth >= 860 ? 10 : 5;
    const visible = enrollment?.slice(0, MAX_VISIBLE) ?? [];
    const overflow = (enrollment?.length ?? 0) - MAX_VISIBLE;

    if (!enrollment || enrollment.length === 0) {
      return (
        <span className="text-[13px] mobile:text-[12px] text-[#8E8E93] italic">
          No students assigned to this course yet
        </span>
      );
    }

    return (
      <div className="flex -space-x-2">
        {visible.map((enroll: any) => {
          const fileUrl = enroll?.User?.File?.url;
          const firstName = enroll?.firstName || '';
          const fallbackLetter = firstName?.charAt(0)?.toUpperCase();

          return (
            <div
              key={enroll?.id}
              className="w-10 h-10 mobile:w-6 mobile:h-6 tablet:w-8 tablet:h-8 rounded-full overflow-hidden flex items-center justify-center bg-[#F1AB16] outline-none focus:outline-none"
            >
              {fileUrl ? (
                <Image
                  src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${fileUrl}`}
                  alt={enroll?.Student?.User?.File?.mimeType || 'student'}
                  className="w-full h-full object-cover"
                  preview={false}
                />
              ) : (
                <span className="text-white font-bold text-lg mobilelg:text-[14px] mt-[2px]">{fallbackLetter}</span>
              )}
            </div>
          );
        })}

        {overflow > 0 && (
          <div className="w-10 h-10 mobile:w-6 mobile:h-6 tablet:w-8 tablet:h-8 rounded-full border-2 border-white flex items-center justify-center bg-[#E5E5EA]">
            <span className="text-[#575759] font-semibold text-[11px] leading-none">
              +
              {overflow}
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      id="divWidth"
      className="border-[1px] border-solid border-[#8E8E93] rounded-[20px] shadow-lg p-6 w-full mx-auto"
    >
      {/* Header */}
      <h2 className="text-[18px] !leading-[22px] font-bold text-text_black_70 mb-6">
        Assigned Students (
        {getDataCourseStudents?.totalStudents || 0}
        )
      </h2>
      <Spin spinning={isLoading}>
        {/* Course rows */}
        <div className="space-y-4">
          {getDataCourseStudents?.teacherCourses?.map((course: any) => (
            <div
              key={course?.id}
              className="flex items-center justify-between pt-1 pb-4 border-b border-x-0 border-t-0 border-solid border-[#E5E5EA]"
            >
              <div className="flex items-center gap-4 mobile:flex-col">
                <AvatarGroup enrollment={course?.students} />
                {course?.studentCount !== 0 && (
                  <p className="text-[#575759] font-medium text-[16px] mobilelg:text-[14px]">
                    {course?.studentCount}
                    {' '}
                    <span className="font-normal">
                      {course?.studentCount === 1 ? 'Student' : 'Students'}
                    </span>
                  </p>
                )}
              </div>

              <div
                role="button"
                tabIndex={0}
                onClick={() => handleCourseClick(course?.id)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') handleCourseClick(course?.id);
                }}
                className="bg-[#F79029] text-white px-4 py-2 mobile:px-2 mobile:py-1 rounded-[7px] flex items-center gap-2 cursor-pointer hover:opacity-90"
              >
                <Image
                  src="/assets/icons/lmsWhite.svg"
                  alt=""
                  preview={false}
                  className="!h-[24px] !w-[24px] mobilelg:!h-[20px] mobilelg:!w-[20px]"
                />
                <span className="text-[12px] mobilelg:text-[10px] font-medium leading-[100%] w-full max-w-[200px] mobilelg:max-w-[100px] truncate">
                  {course?.title}
                </span>
              </div>
            </div>
          ))}
        </div>
      </Spin>
    </div>
  );
}

export default AssignedStudents;
