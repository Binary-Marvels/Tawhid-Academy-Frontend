import React from 'react';
import { Image, Progress } from 'antd';

interface CourseCardProps {
  imageSrc: string;
  courseTitle: string;
  progress: number;
  completedDate: string;
}
export default function CourseCard({
  imageSrc,
  courseTitle,
  progress,
  completedDate,
}: CourseCardProps) {
  return (
    <div
      className="flex gap-4 p-2 items-center max-w-lg bg-white"
      style={{ border: '1px solid #D1D5DB', borderRadius: '10px' }}
    >
      {/* course image */}
      <div className="flex-shrink-0 w-32 h-20 rounded-md overflow-hidden">
        <Image
          src={imageSrc}
          alt="Course thumbnail"
          width={128}
          height={80}
          preview={false}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
          }}
        />
      </div>

      {/* course info */}
      <div className="flex-1 min-w-0">
        {/* top row: label & completed date */}
        <div className="flex justify-between items-start text-sm text-gray-700 mb-1">
          <div className="flex items-center gap-1 font-medium text-gray-800">
            <Image
              src="/assets/icons/lms.svg"
              alt="Course Icon"
              width={18}
              height={18}
              preview={false}
            />
            Course
          </div>

          <div className="font-semibold text-xs">
            Completed Date:
            {' '}
            <span className="font-bold">{completedDate}</span>
          </div>
        </div>

        {/* course title */}
        <h5 className="mb-1 text-gray-900 font-semibold">{courseTitle}</h5>

        {/* progress text */}
        <p className="text-sm text-gray-600 font-semibold mb-1">
          Progress:
          {' '}
          <span className="font-bold">
            {progress}
            %
          </span>
        </p>

        {/* progress bar */}
        <Progress
          percent={progress}
          strokeColor="#22c55e"
          showInfo={false}
          strokeWidth={8}
          className="mb-1"
        />
      </div>
    </div>
  );
}
