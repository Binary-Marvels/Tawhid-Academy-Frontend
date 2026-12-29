import { Button, Image, Input } from 'antd';
import { useRouter } from 'next/router';
import React, { forwardRef } from 'react';
import CourseSelect from '../../QuizCard/QuizCardHeader/CourseSelect/CourseSelect';
import UnitSelect from '../../QuizCard/QuizCardHeader/UnitSelect/UnitSelect';
import SubjectSelect from './SubjectSelect/SubjectSelect';
import { LessonHeaderProps } from '../../../interface/lms.interface';

const LessonHeader = forwardRef<HTMLDivElement, LessonHeaderProps>(
  (
    {
      courseId,
      unitId,
      setCourseId,
      setUnitId,
      setSubjectId,
      subjectId,
      searchlesson,
      setSearchlesson,
    },
    ref,
  ) => {
    const router = useRouter();
    const raw = localStorage.getItem('toheeda-academy') as any;
    const parsedDataUser = JSON.parse(raw);
    const userRole = parsedDataUser?.User?.role;
    return (
      <div
        ref={ref}
        className="h-auto w-full max-w-full flex flex-col bg-[#F7F8FA] items-center rounded-tl-[20px] rounded-tr-[20px] absolute z-[1] p-4 md:px-6 lg:px-8"
      >
        <div className="w-full flex items-center justify-between">
          <div className="flex gap-3 items-center">
            <div className="bg-white h-[40px] w-[40px] rounded-[5px] flex items-center justify-center p-1.5">
              <Image src="/assets/icons/lmsHeader.png" preview={false} />
            </div>
            <p className="text-primary_color font-roboto font-bold text-[15px] leading-[25px]">
              Lessons
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-full gap-2 flex-wrap justify-end items-center desktop:hidden flex">
              <Input
                className="customSelect w-full max-w-[150px] p-[10px] h-[40px] pr-[1px] bg-white rounded-[30px] border-solid border-[1px] border-[#d9d9d9]"
                placeholder="Search Lesson"
                value={searchlesson}
                onChange={(e) => setSearchlesson(e?.target?.value)}
                allowClear
              />
              <div className="min-w-[150px]">
                <SubjectSelect setSubjectId={setSubjectId} />
              </div>
              <div className="min-w-[150px]">
                <CourseSelect setCourseId={setCourseId} subjectId={subjectId} type="Lesson" />
              </div>
              <div className="min-w-[150px]">
                <UnitSelect
                  courseId={courseId}
                  unitId={unitId}
                  setUnitId={setUnitId}
                  type="Lesson"
                />
              </div>
            </div>
            {(userRole === 'ADMIN' || userRole === 'LMS_MANAGER') && (
              <Button
                className="!bg-primary_color hover:!bg-primary_color !text-white py-2 px-4 rounded-[20px] border-transparent flex items-center h-[40px] min-w-[50px] sm:min-w-[90px] md:min-w-[133px] justify-center font-bold leading-[20px] text-[12px]"
                onClick={() => router.push('/lessons/add-lesson')}
              >
                Add New Lesson
              </Button>
            )}
          </div>
        </div>
        <div className="w-full gap-2 flex-wrap items-center pt-4 desktop:flex hidden">
          <Input
            className="customSelect w-full max-w-[150px] p-[10px] h-[40px] pr-[1px] bg-white rounded-[30px] border-solid border-[1px] border-[#d9d9d9]"
            placeholder="Search Lesson"
            value={searchlesson}
            onChange={(e) => setSearchlesson(e?.target?.value)}
            allowClear
          />
          <div className="min-w-[150px]">
            <SubjectSelect setSubjectId={setSubjectId} />
          </div>
          <div className="min-w-[150px]">
            <CourseSelect setCourseId={setCourseId} subjectId={subjectId} type="Lesson" />
          </div>
          <div className="min-w-[150px]">
            <UnitSelect courseId={courseId} unitId={unitId} setUnitId={setUnitId} type="Lesson" />
          </div>
        </div>
      </div>
    );
  },
);
LessonHeader.displayName = 'LessonHeader';

export default LessonHeader;
