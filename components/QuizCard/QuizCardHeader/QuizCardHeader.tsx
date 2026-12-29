import { Button, Image, Input } from 'antd';
import { useRouter } from 'next/router';
import React, { forwardRef } from 'react';
import CourseSelect from './CourseSelect/CourseSelect';
import UnitSelect from './UnitSelect/UnitSelect';
import LessonSelect from './LessonSelect/LessonSelect';
import { QuizHeaderProps } from '../../../interface/lms.interface';

const QuizCardHeader = forwardRef<HTMLDivElement, QuizHeaderProps>(
  (
    {
 courseId, unitId, lessonId, setCourseId, setUnitId, setLesson, searchQuiz, setSearchQuiz,
},
    ref,
  ) => {
    const router = useRouter();
    const getData: any = localStorage.getItem('toheeda-academy');
    const getMe = JSON.parse(getData);
    return (
      <div
        ref={ref}
        className="h-auto w-full max-w-full flex flex-col bg-[#F7F8FA] items-center rounded-tl-[20px] rounded-tr-[20px] absolute z-[1] p-4 md:px-6 lg:px-8"
      >
        <div className="w-full flex items-center justify-between">
          <div className="flex gap-3 items-center">
            <div className="bg-white h-[40px] w-[40px] rounded-[5px] flex items-center justify-center p-1.5">
              <Image preview={false} src="/assets/icons/lmsHeader.png" />
            </div>
            <p className="text-primary_color font-roboto font-bold text-[15px] leading-[25px]">
              Quiz
            </p>
          </div>
          <div className="w-full flex items-center justify-end gap-2">
            <div className="w-full gap-2 flex-wrap justify-end items-center desktop:hidden flex">
              <div className="min-w-[150px]">
                <CourseSelect setCourseId={setCourseId} />
              </div>
              <div className="min-w-[150px]">
                <UnitSelect courseId={courseId} unitId={unitId} setUnitId={setUnitId} />
              </div>
              <div className="min-w-[150px]">
                <LessonSelect
                  courseId={courseId}
                  unitId={unitId}
                  lessonId={lessonId}
                  setLesson={setLesson}
                />
              </div>

              <Input
                className="customSelect w-full max-w-[200px] p-[10px] h-[40px] pr-[1px] bg-white rounded-[30px]"
                placeholder="Search Quiz"
                value={searchQuiz}
                onChange={(e) => setSearchQuiz(e?.target?.value)}
                allowClear
              />
            </div>

            {getMe?.User?.role !== 'TEACHER' && (
              <Button
                className="!bg-primary_color hover:!bg-primary_color !text-white py-2 px-4 rounded-[20px] border-transparent flex items-center h-[40px] min-w-[50px] sm:min-w-[90px] md:min-w-[133px] justify-center font-bold leading-[20px] text-[12px]"
                onClick={() => router.push('/quizzes/add-quiz')}
              >
                <div className="tabletminSm:hidden text-[1.3rem]">+</div>
                <div className="tablet:hidden">Add new Quiz</div>
              </Button>
            )}
          </div>
        </div>

        <div className="w-full gap-2 flex-wrap items-center pt-4 desktop:flex hidden">
          <div className="min-w-[150px]">
            <CourseSelect setCourseId={setCourseId} />
          </div>

          <div className="min-w-[150px]">
            <UnitSelect courseId={courseId} unitId={unitId} setUnitId={setUnitId} />
          </div>
          <div className="min-w-[150px]">
            <LessonSelect
              courseId={courseId}
              unitId={unitId}
              lessonId={lessonId}
              setLesson={setLesson}
            />
          </div>

          <Input
            className="customSelect w-full max-w-[200px] p-[10px] h-[40px] pr-[1px] bg-white rounded-[30px]"
            placeholder="Search Quiz"
            value={searchQuiz}
            onChange={(e) => setSearchQuiz(e?.target?.value)}
            allowClear
          />
        </div>
      </div>
    );
  },
);
QuizCardHeader.displayName = 'QuizCardHeader';

export default QuizCardHeader;
