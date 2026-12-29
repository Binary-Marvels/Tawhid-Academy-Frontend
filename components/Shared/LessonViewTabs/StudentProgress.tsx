import { Image, Tag } from 'antd';
import React from 'react';

interface Lesson {
  lessonId: number;
  lessonTitle: string;
  lessonSequence: number;
  isCompleted: boolean;
  isSkipped: boolean;
}

interface Unit {
  unitId: number;
  unitTitle: string;
  unitSequence: number;
  lessons: Lesson[];
}

interface CourseData {
  courseId: number;
  courseTitle: string;
  units: Unit[];
}

function StudentProgress({ data }: { data: CourseData }) {
  return (
    <div>
      <h2 className="text-[#00000099] text-[16px] font-semibold leading-[18px] pb-3">
        Student Progress
      </h2>
      <div className="w-full flex flex-col gap-2">
        <div className="flex justify-start items-center bg-[#F5F6F8] border-[1px] border-solid border-[#D5D5D5] p-3 rounded-[4.5px] gap-2">
          <div className="flex-shrink-0">
            <div className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 flex items-center justify-center">
              <Image
                src="/assets/icons/courseNew.svg"
                alt=""
                preview={false}
                height={23}
                width={23}
                className="w-full h-full object-contain"
              />
            </div>
          </div>
          <p className="text-[#202224] text-[14px] font-normal leading-[100%] truncate pr-10">
            {data?.courseTitle}
          </p>
        </div>

        {data?.units?.map((unit) => (
          <div key={unit?.unitId} className="flex flex-col gap-2">
            {/* Unit */}
            <div className="pl-6 flex justify-start items-center bg-[#F5F6F8] border-[1px] border-solid border-[#D5D5D5] p-3 rounded-[4.5px] gap-2">
              <div className="flex-shrink-0">
                <div className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 flex items-center justify-center">
                  <Image
                    src="/assets/icons/unit.svg"
                    alt=""
                    preview={false}
                    height={30}
                    width={30}
                    className="w-full h-full object-contain"
                  />
                </div>
              </div>
              &#8226;
              <p className="text-[#202224] text-[14px] font-normal leading-[100%] truncate pr-10">
                {unit?.unitTitle}
              </p>
            </div>

            {/* Lessons */}
            {unit?.lessons?.map((lesson) => (
              <div
                key={lesson?.lessonId}
                className="pl-12 flex justify-between items-center border-[1px] border-solid p-3 rounded-[4.5px] gap-2"
                style={
                  lesson?.isCompleted
                    ? { backgroundColor: '#34C75926', border: '1px solid #00D200' }
                    : { backgroundColor: '#0296E526', border: '1px solid #0296E5' }
                }
              >
                <div className="flex items-center gap-2 flex-1 min-w-0">
                  <div className="flex-shrink-0">
                    <div className="w-6 h-6 sm:w-7 sm:h-7 md:w-8 md:h-8 flex items-center justify-center">
                      <Image
                        src="/assets/icons/lesson.svg"
                        alt=""
                        preview={false}
                        height={30}
                        width={30}
                        className="w-full h-full object-contain"
                      />
                    </div>
                  </div>
                  &#8226;
                  <p className="text-[#202224] text-[14px] font-normal leading-[100%] truncate">
                    {lesson?.lessonTitle}
                  </p>
                </div>
                {lesson?.isSkipped ? (
                  <Tag
                    color="#5EABD6"
                    className={`flex-shrink-0 ml-2 ${!lesson?.isCompleted && '!text-black'} !text-[14px] font-normal h-[22px] w-[85px] flex justify-center items-center`}
                  >
                    Skipped
                  </Tag>
                ) : (
                  <Tag
                    color={lesson?.isCompleted ? '#29CC39' : '#ffffff'}
                    className={`flex-shrink-0 ml-2 ${!lesson?.isCompleted && '!text-black'} !text-[14px] font-normal h-[22px] w-[85px] flex justify-center items-center`}
                  >
                    {lesson?.isCompleted ? 'Completed' : 'In Progress'}
                  </Tag>
                )}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export default StudentProgress;
