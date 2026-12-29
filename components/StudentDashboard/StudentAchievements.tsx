import React from 'react';
import { Image } from 'antd';
import { achievementsData } from '../../utils/studentAchievementData';

export default function StudentAchievements() {
  return (
    <div className="p-2 w-full">
      {/* Header */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-medium">Your Achievements</h2>
        <span className="text-sm cursor-pointer">View all</span>
      </div>

      {/* Achievement cards */}
      {achievementsData?.map((item) => (
        <div
          key={item?.id}
          className="flex justify-between items-center bg-white rounded-xl p-3 mb-3 flex-wrap"
          style={{ border: '1px solid #D1D5DB' }}
        >
          {/* Left content */}
          <div className="flex-1 pr-4 min-w-[200px]">
            {/* Level badge */}
            <span className="inline-block text-[11px] bg-teal-500 text-white px-3 py-1 rounded">
              {item?.level}
            </span>

            {/* Title */}
            <h3 className="text-sm font-semibold mt-1">{item?.title}</h3>

            {/* Description */}
            <p className="text-xs text-gray-500 mt-1">{item?.description}</p>

            {/* Progress Bar and text */}
            <div className="mt-3">
              <div className="h-[6px] bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-green-500 rounded-full"
                  style={{ width: `${item?.progress ?? 0}%` }}
                />
              </div>

              <p className="text-[11px] text-gray-500 mt-1">
                Your achievements
                {' '}
                <strong>
                  {item?.progress ?? 0}
                  %
                </strong>
              </p>
            </div>
          </div>

          {/* Right Content */}
          <div className="flex flex-col items-center justify-center flex-shrink-0 min-w-[60px] mt-2 sm:mt-0">
            <div className="w-[50px] h-[50px] relative flex justify-center items-center">
              <Image
                src="/assets/images/achievement.svg"
                alt="badge"
                width={70}
                height={70}
                preview={false}
                style={{
                  objectFit: 'contain',
                }}
              />
            </div>
            <span className="text-xs text-gray-500 mt-1 cursor-pointer hover:underline">
              View details
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
