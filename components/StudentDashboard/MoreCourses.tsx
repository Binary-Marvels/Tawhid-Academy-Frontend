import React from 'react';
import { useInfiniteQuery } from 'react-query';
import { Button, message, Spin } from 'antd';
import { AxiosError } from 'axios';
import LmsCard from '../Shared/LmsCard/LmsCard';
import { getCourses } from '../../services/courses';
import { ErrorResponse } from '../Users/UserTable.interface';

export default function MoreCourses() {
  const { data, isLoading } = useInfiniteQuery(
    ['get-all-courses'],
    ({ pageParam = 0 }) => getCourses({
        skip: pageParam,
        take: 10,
        // createdBy: 'USER',
      }),
    {
      onError: (err: AxiosError<ErrorResponse>) => {
        message.error({
          content: err?.response?.data?.message,
        });
      },
      select: (res) => ({
        pages: res?.pages?.map((val) => val?.courses)?.flat(),
        pageParams: res.pages[0].count,
      }),
      keepPreviousData: true,
      getNextPageParam: (lastPage) => lastPage.nextFrom,
    },
  );

  return (
    <div className="w-full">
      {/* heading */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-[16px] font-[600] text-black">More Courses by Tawhid Academy</h2>
        <Button className="!border-none !shadow-none" href="/courses">
          View All
        </Button>
      </div>

      {isLoading && <Spin />}

      {/* Large screens: horizontal scroll */}
      {!isLoading && (
        <div className="minTabletlg:block hidden w-full overflow-x-auto no-scrollbar">
          <div className="flex flex-nowrap gap-[10px] mb-4">
            {data?.pages?.map((course) => (
              <div key={course?.id} className="flex-shrink-0 w-[280px]">
                <LmsCard type="courses" card={course} />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Small screens: grid wrap centered */}
      {!isLoading && (
        <div
          className="minTabletlg:hidden grid gap-[23px] mb-5"
          style={{
            gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
          }}
        >
          {data?.pages?.map((course) => (
            <div key={course?.id} className="w-full">
              <LmsCard type="courses" card={course} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
