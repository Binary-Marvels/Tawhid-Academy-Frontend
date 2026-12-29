import { Image, Rate, Typography } from 'antd';
import React from 'react';

const { Paragraph } = Typography;

export interface RatingData {
  id: number;
  name: string;
  rating: number;
  date: string;
  desc: string;
}
interface RatingCardProps {
  data: RatingData;
}

function RatingCard({ data }: RatingCardProps) {
  return (
    <div className="bg-white rounded-3xl shadow-lg p-6 pb-4 w-full min-h-[300px] mx-auto border-[1px] border-solid border-[#8E8E93]">
      {/* Header with profile and rating */}
      <div className="flex items-start gap-3 mb-4">
        {/* Avatar */}
        <div className="w-[45px] h-[45px] rounded-full overflow-hidden bg-pink-200 flex-shrink-0">
          <Image
            src="/assets/images/dummyProfileImage.png"
            alt=""
            preview={false}
            className="!w-[45px] !h-[45px] object-cover"
          />
        </div>

        {/* Name and date */}
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h3 className="text-[14px] !leading-[22px] font-bold text-text_black_70">
              {data?.name}
            </h3>
            <p className="text-[11px] !leading-[25px] font-normal text-[#575759]">
              Submitted :
              {' '}
              <span className="text-text_black_70 font-semibold">{data?.date}</span>
            </p>
          </div>

          {/* Star rating */}
          <div className="flex items-center gap-2">
            <div className="flex gap-1 teacher-review">
              <Rate allowHalf value={data?.rating} className="text-[#FFCA4B]" />
            </div>
            <span className="text-[13px] !leading-[12px] font-normal text-[#575759]">
              {data?.rating}
              {' '}
              out of 5
            </span>
          </div>
        </div>
      </div>

      {/* Review text */}
      <div>
        <Paragraph
          ellipsis={{
            rows: 7,
            expandable: true,
            symbol: 'Read more',
          }}
          className="!text-[14px] !leading-[25px] !font-normal !text-[#625B71]"
        >
          {data?.desc}
        </Paragraph>
      </div>
    </div>
  );
}

export default RatingCard;
