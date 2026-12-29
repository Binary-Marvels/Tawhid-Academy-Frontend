import React from 'react';
import { useQuery } from 'react-query';
import {
  Empty, Image, message, Spin,
} from 'antd';
import { getTopPerformingCourses } from '../../../services/graphs';

const bgColorMap = ['#34C759', '#FF3B30', '#FFD60A', '#FF9500', '#AF52DE'];

function TopPerformingCoursesGraph() {
  const { data, isLoading } = useQuery(['top-performing-courses'], getTopPerformingCourses, {
    onError: (err: any) => {
      message.error(err?.response?.data?.error || err?.response?.data?.message || 'Could not load the top courses');
    },
  });

  return (
    <div className="flex justify-center items-center h-[300px] w-full bg-white px-[20px] py-[10px] rounded-[21px] shadow-sm border-[1px] border-solid border-[#8E8E93]">
      <div className="flex flex-col w-full h-full">
        {/* Header */}
        <div className="flex justify-between items-center w-full pb-2 pt-3">
          <div className="flex justify-start items-center w-full">
            <span className="text-[12px] leading-[12px] text-[#9291A5] font-normal tablet:text-[11px]">
              Our Top Performing
            </span>
          </div>
        </div>
        <div className="flex justify-start items-center w-full pb-5">
          <h2 className="text-[15px] leading-[14px] font-medium text-text_black_70 tablet:text-[13px]">
            Courses
          </h2>
        </div>

        {/* Course List */}
        {isLoading && (
          <div className="flex justify-center items-center w-full h-full">
            <Spin />
          </div>
        )}
        {!isLoading && !data?.topCourses?.length && (
          <div className="flex justify-center items-center w-full h-full">
            <Empty description="No courses yet" />
          </div>
        )}
        {!isLoading && !!data?.topCourses?.length && (
          <div className="flex flex-col gap-4">
            {data?.topCourses?.map((course: any, index: number) => (
              <div key={course?.id} className="flex items-center gap-3">
                {/* Colored Icon */}
                <div
                  className="rounded-[5px] w-[35px] h-[38px] flex justify-center items-center tablet:w-[30px] tablet:h-[33px]"
                  style={{
                    backgroundColor: bgColorMap[index % bgColorMap.length],
                  }}
                >
                  <Image
                    height={20.7}
                    width={15.5}
                    src="/assets/icons/courseHat.svg"
                    alt="course"
                    preview={false}
                  />
                </div>

                {/* Course Info */}
                <div className="flex flex-col gap-2 max-w-[80%]">
                  <span className="text-[14px] leading-[100%] font-medium text-[#202224] truncate tablet:text-[12px]">
                    {course?.title}
                  </span>
                  <div className="text-[12px] leading-[17px] font-normal text-text_black_70 flex items-center gap-2">
                    <div className="flex items-center gap-[6px]">
                      <Image
                        height={12}
                        width={12}
                        src="/assets/icons/courseRating.svg"
                        className="pb-[3px]"
                        preview={false}
                      />
                      {/* average of the ratings its students gave their teachers */}
                      {typeof course?.rating === 'number' ? course.rating.toFixed(1) : 'No ratings yet'}
                    </div>
                    -
                    <div className="flex items-center gap-[6px]">
                      <Image
                        height={12}
                        width={12}
                        src="/assets/icons/enrolled.svg"
                        className="pb-[3px]"
                        preview={false}
                      />
                      {course?.studentCount}
                      + Enrolled
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default TopPerformingCoursesGraph;
