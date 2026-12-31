/* eslint-disable react/require-default-props */
/* eslint-disable no-underscore-dangle */
import {
 Empty, Image, message, Spin,
} from 'antd';
import React from 'react';
import { InfiniteData, useInfiniteQuery } from 'react-query';
import { teachers } from '../../../services/viewProfile';

interface TeacherAssignedProps {
  courseId?: number;
  subjectId?: number;
}

function TeacherAssigned({ courseId = undefined, subjectId = undefined }: TeacherAssignedProps) {
  const { data, isLoading } = useInfiniteQuery(
    ['get-teachers', courseId, subjectId], // Fixed key name
    () => teachers({
        courseId,
        subjectId,
      }),
    {
      select: (res: InfiniteData<any>) => ({
        pages: res?.pages?.[0]?.data || [], // Added safety checks
        pageParams: res?.pages?.[0]?.count || 0,
      }),
      refetchOnWindowFocus: false,
      onError: (err: any) => {
        message.error(err?.response?.data?.message || 'Failed to fetch teachers');
      },
    },
  );

  if (data?.pages && data?.pages?.length <= 0) {
    return null;
  }

  const renderContent = () => {
    if (isLoading) {
      return (
        <div className="flex justify-center items-center py-8 w-full">
          <Spin spinning />
        </div>
      );
    }

    if (data?.pages && data?.pages?.length > 0) {
      return data?.pages?.map((user: any) => (
        <div className="flex justify-center gap-[4px]" key={user?.Teacher?.id}>
          <div>
            {user?.File?.url ? (
              <Image
                src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${user?.File?.url}`}
                alt={
                  `${user?.Teacher?.firstName || ''} ${user?.Teacher?.lastName || ''}`.trim()
                  || 'Teacher'
                }
                preview={false}
                className="!h-[50px] !w-[50px] rounded-full object-cover"
              />
            ) : (
              <div className="h-[50px] w-[50px] rounded-full bg-[#029385] flex items-center justify-center text-white text-[20px] font-semibold">
                {(
                  user?.Teacher?.firstName?.[0]
                  || user?.Teacher?.lastName?.[0]
                  || 'T'
                ).toUpperCase()}
              </div>
            )}
          </div>
          <div className="flex flex-col gap-2">
            <div className="text-[14px] font-[500] leading-[14px]">
              {user?.Teacher?.firstName}
              {' '}
              {user?.Teacher?.lastName}
            </div>
            <div className="text-[12px] text-black font-[400] leading-[15px]">
              Quran Teacher at Tawhid Academy
            </div>
            <div className="flex flex-row flex-wrap gap-[6px]">
              <div className="flex justify-center items-center flex-row gap-1">
                <Image
                  src="/assets/icons/star.svg"
                  alt="Rating"
                  preview={false}
                  className="!h-[10px] !w-[10px] !mb-[4px]"
                />
                <div className="text-[10px] font-[500] leading-[10px] opacity-70">
                  {user?.Teacher?.rating?.averageRating}
                </div>
              </div>
              <div className="flex justify-center items-center flex-row gap-1">
                <Image
                  src="/assets/icons/student.svg"
                  alt="Students"
                  preview={false}
                  className="!h-[10px] !w-[10px] !mb-[4px]"
                />
                <div className="text-[10px] font-[500] leading-[10px] opacity-70">
                  {user?.Teacher?._count?.Student || 0}
                  {' '}
                  Students
                </div>
              </div>
              <div className="flex justify-center items-center flex-row gap-1">
                <Image
                  src="/assets/icons/courses.svg"
                  alt="Courses"
                  preview={false}
                  className="!h-[10px] !w-[10px] !mb-[4px]"
                />
                <div className="text-[10px] font-[500] leading-[10px] opacity-70">
                  {user?.Teacher?._count?.Course || 0}
                  {' '}
                  Courses
                </div>
              </div>
            </div>
          </div>
        </div>
      ));
    }

    return (
      <div className="flex justify-center items-center py-8 w-full">
        <Empty description="No teachers found" />
      </div>
    );
  };

  return (
    <div className="w-full pt-6 pb-4">
      <div className="w-full flex justify-between items-center flex-row pb-4">
        <div className="text-[16px] font-[600] text-[#000000] leading-[18px]">Teachers</div>
      </div>
      <div className="flex items-center flex-wrap gap-[32px]">{renderContent()}</div>
    </div>
  );
}

export default TeacherAssigned;
