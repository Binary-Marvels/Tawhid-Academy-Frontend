/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable react/no-array-index-key */
import { Col, Image, Row } from 'antd';
import dayjs from 'dayjs';
import { useRouter } from 'next/router';
import React from 'react';

interface LessonQuizListProps {
  title: string;
  updatedAt: string;
  duration: string;
  difficulty: string;
  id: number;
  Image: any;
  LessonQuizSequence: any;
}

export default function LessonQuizList({
  title,
  updatedAt,
  LessonQuizSequence,
  duration,
  difficulty,
  id,
  Image: quizImg,
}: LessonQuizListProps) {
  const router = useRouter();

  const cardRoute = () => {
    router.push(`/quizzes/quiz-detail?id=${id}&&name=${title}&&title=${title}`);
  };
  return (
    <Row
      className="w-full rounded-[3px] p-[10px] border-solid border-[#8E8E93] border-[1px] cursor-pointer"
      onClick={() => cardRoute()}
      gutter={[0, 8]}
    >
      <Col xs={8} sm={4} md={4} lg={4} xl={4} className="flex items-center gap-[8px]">
        <Image
          preview={false}
          src="/assets/icons/lessonWithBg.svg"
          alt="unit"
          width={22}
          height={22}
        />
        <span className="text-[16px] font-[500] text-[#575759] leading-[18px]">
          {/* {coursesCount} */}
          {LessonQuizSequence[0]?.sequence || 0}
        </span>
        <span className="text-[14px] font-[400] text-[#575759] leading-[18px]">Quiz</span>
      </Col>
      <Col xs={24} sm={12} md={12} lg={12} xl={12} className="flex items-center gap-4 flex-grow">
        <div className="flex justify-start items-start">
          <Image
            preview={false}
            src={quizImg?.url && `${process.env.NEXT_PUBLIC_BACKEND_URL}/${quizImg?.url}`}
            // src="/assets/images/courseProgressCover.svg"
            alt="cover"
            width={85}
            height={53}
            className="object-cover rounded-md"
          />
        </div>

        {/* Info */}
        <div className="flex flex-col justify-between flex-grow gap-[2px]">
          <h3 className="text-[12px] leading-[15px] font-[600] text-[#000000] line-clamp-1">
            {title}
          </h3>
          <p className="text-[11px] leading-[15px] font-[400] text-[#000000] opacity-70">
            Edited
            {' '}
            {updatedAt ? dayjs(updatedAt)?.fromNow() : 'N/A'}
          </p>
        </div>
      </Col>

      <Col xs={8} sm={4} md={4} lg={4} xl={4} className="flex items-center gap-[8px]">
        <Image
          preview={false}
          src="/assets/icons/clockWithBg.svg"
          alt="unit"
          width={22}
          height={22}
        />
        <span className="text-[16px] font-[500] text-[#575759] leading-[18px]">
          {duration || 0}
        </span>
        {/* <span className="text-[14px] font-[400] text-[#575759] leading-[18px]">Hours</span> */}
      </Col>
      <Col xs={8} sm={4} md={4} lg={4} xl={4} className="flex items-center gap-[8px]">
        <Image
          preview={false}
          src="/assets/icons/difficultyMeter.svg"
          alt="unit"
          width={22}
          height={22}
        />

        <span className="text-[14px] font-[500] text-[#575759] leading-[18px]">
          {(difficulty || 'Medium')?.charAt(0)?.toUpperCase()
            + (difficulty || 'Medium')?.slice(1)?.toLowerCase()}
        </span>
      </Col>
    </Row>
  );
}
