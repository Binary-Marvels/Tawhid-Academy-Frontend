import React from 'react';
import Link from 'next/link'; // Import Link for routing
import { Image } from 'antd';

export interface CardProps {
  id: number;
  url: string;
  title: string;
  description: string;
  level: number;
  Illustration: any;
}

function CourseCard({
  card,
  subjectId,
  subjectName,
}: {
  card: CardProps;
  subjectId?: number;
  subjectName?: string;
}) {
  return (
    <Link href={{
        pathname: `/courses/course`,
        query: {
          id: card?.id,
          subjectId,
          subjectName,
        },
      }}
    >
      <div className="w-full h-[260px] bg-gray-100 rounded-lg shadow-md p-4 leading-[30px] flex justify-center items-center flex-col cursor-pointer">
        <div className="w-full h-full !rounded-lg overflow-hidden lms-img">
          <Image
            preview={false}
            src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${card?.Illustration?.url}`}
            alt={card?.title}
            style={{
              objectFit: 'cover', // Ensure the image is not stretched
              height: '100%', // Ensure the image takes full height
              width: '100%', // Ensure the image takes full width
            }}
          />
        </div>
        <div className="pt-[10px] w-full">
          <div className="w-full flex flex-row justify-between items-center pb-2">
            <h3 className="text-[18px] leading-[20px] font-[600] text-text_color">
              {card?.title}
            </h3>
            <div>
              {card?.level && (
              <h3 className="bg-gradient-to-r from-[#FFE100] to-[#FA9303] text-[15px] leading-[20px] font-[600] text-white py-1 px-2 rounded-[5px]">
                Level
                {' '}
                {card?.level}
              </h3>
            )}
            </div>
          </div>
          {/* <p className="font-[500] text-[14px] leading-[15px] text-text_color line-clamp-3">
            {card?.description}
          </p> */}
        </div>
      </div>
    </Link>
  );
}

CourseCard.defaultProps = {
  subjectId: undefined,
  subjectName: undefined,
};

export default CourseCard;
