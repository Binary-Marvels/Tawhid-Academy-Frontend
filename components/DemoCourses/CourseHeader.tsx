import { Button, Image, Input } from 'antd';
import { useRouter } from 'next/router';
import React, { forwardRef } from 'react';
import { DemoCourseHeaderProps } from '../../interface/lms.interface';
import CourseSelect from '../Units/CourseSelect';

const DemoCourseHeader = forwardRef<HTMLDivElement, DemoCourseHeaderProps>(
  ({
 searchCourse, setSearchCourse, courseId, setCourseId,
}, ref) => {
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
            <p className="text-primary_color font-roboto font-bold text-[15px] leading-[25px] min-w-[110px]">
              Demo Course
            </p>
          </div>
          <div className="w-full flex items-center justify-end gap-2">
            <div className="w-full gap-2 flex-wrap justify-end items-center maxTabletlg:hidden flex">
              <CourseSelect
                isSubjectNeeded={false}
                course={courseId}
                setCourse={setCourseId}
              />
              <Input
                className="customSelect w-full max-w-[200px] p-[10px] h-[40px] pr-[1px] bg-white rounded-[30px] !border-none"
                placeholder="Search Course"
                value={searchCourse}
                onChange={(e) => setSearchCourse(e?.target?.value)}
                allowClear
              />
            </div>

            {userRole !== 'TEACHER' && (
              <Button
                className="!bg-primary_color hover:!bg-primary_color !text-white py-2 px-4 rounded-[20px] border-transparent flex items-center h-[40px] min-w-[50px] sm:min-w-[90px] md:min-w-[133px] justify-center font-bold leading-[20px] text-[12px]"
                onClick={() => router.push('/demo-courses/add-demo-course')}
              >
                Add Demo Course
              </Button>
            )}
          </div>
        </div>
        <div className="w-full gap-2 flex-wrap items-center pt-4 maxTabletlg:flex hidden">
          <CourseSelect
            isSubjectNeeded={false}
            course={courseId}
            setCourse={setCourseId}
          />
          <Input
            className="customSelect w-full max-w-[200px] p-[10px] h-[40px] pr-[1px] bg-white rounded-[30px] !border-none"
            placeholder="Search Course"
            value={searchCourse}
            onChange={(e) => setSearchCourse(e?.target?.value)}
            allowClear
          />
        </div>
      </div>
    );
  },
);
DemoCourseHeader.displayName = 'DemoCourseHeader';

export default DemoCourseHeader;
