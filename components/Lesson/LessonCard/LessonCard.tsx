import React from 'react';
import Link from 'next/link'; // Import Link for routing
import { Col, Image, Row } from 'antd';
import ActionButton from '../ActionButton/ActionButton';

function LessonCard({ cardDetail }: { cardDetail: any }) {
  return (
    <Link href={`/lessons/general-info?id=${cardDetail?.id}&name=${cardDetail?.title}`}>
      <div className="relative flex justify-start items-center flex-row mobile:flex-col p-[20px] w-full h-full rounded-[15px] border-2 border-solid border-[#F4F4F4] cursor-pointer">
        <div className="w-full h-full max-w-[110px]">
          <Image
            preview={false}
            src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${cardDetail?.Illustration?.url}`}
            alt="lesson-image"
            className="!rounded-[5px] !w-full !h-full !object-contain"
          />
        </div>
        <div className="flex justify-start items-center flex-col  w-full h-full  gap-y-[15px] p-[20px]">
          <div className="flex justify-between items-center w-full ">
            <div className="text-text_color text-[18px] font-[600]">
              {cardDetail?.title}
            </div>
            <div className="mobile:hidden">
              <ActionButton type="lesson" id={cardDetail?.id} />
            </div>
          </div>
          <div className="flex justify-start items-center w-full ">
            <Row
              gutter={[16, 16]}
              className="flex justify-start items-center w-full"
            >
              <Col xs={24} sm={12} md={8} lg={8} xl={8} xxl={6}>
                <div className="flex justify-start items-center w-full  gap-x-[10px] ">
                  <div className="flex justify-center items-center w-[20px] h-[20px]  ">
                    <Image
                      preview={false}
                      src="/assets/icons/timer_lesson.svg"
                      alt="icons"
                      height="100%"
                      width="100%"
                    />
                  </div>
                  <div className="flex justify-start items-center w-full   text-text_color  font-[600] text-[12px]">
                    {cardDetail?.slideDeck ? "1" : "0"}
                    {' '}
                    Slide Deck
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={12} md={8} lg={8} xl={8} xxl={6}>
                <div className="flex justify-center items-center w-full  gap-x-[10px] ">
                  <div className="flex justify-center items-center w-[20px] h-[20px] ">
                    <Image
                      preview={false}
                      src="/assets/icons/videoLesson.svg"
                      alt="lesson-image"
                      height="100%"
                      width="100%"
                    />
                  </div>
                  <div className="flex justify-start items-center w-full   text-text_color  font-[600] text-[12px]">
                    {cardDetail?.LessonVideo ? "1" : "0"}
                    {' '}
                    Videos
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={12} md={8} lg={8} xl={8} xxl={6}>
                <div className="flex justify-center items-center w-full gap-x-[10px]">
                  <div className="flex justify-center items-center w-[20px] h-[20px]">
                    <Image
                      preview={false}
                      src="/assets/icons/quizLesson.svg"
                      alt="lesson-image"
                      height="100%"
                      width="100%"
                    />
                  </div>
                  <div className="flex justify-start items-center w-full text-text_color font-[600] text-[12px]">
                    {cardDetail?.Quiz?.length}
                    {' '}
                    Quizzes
                  </div>
                </div>
              </Col>
              <Col xs={24} sm={12} md={8} lg={8} xl={8} xxl={6}>
                <div className="flex justify-center items-center w-full gap-x-[10px]">
                  <div className="flex justify-center items-center w-[20px] h-[20px]">
                    <Image
                      preview={false}
                      src="/assets/icons/resultQuiz.svg"
                      alt="lesson-image"
                      height="100%"
                      width="100%"
                    />
                  </div>
                  <div className="flex justify-start items-center w-full text-text_color font-[600] text-[12px]">
                    {cardDetail?.QuizResult || 0}
                    {' '}
                    Quiz Result
                  </div>
                </div>
              </Col>
            </Row>
          </div>
        </div>
        <div className="right-3 top-4 absolute hidden mobile:block">
          <ActionButton type="lesson" id={cardDetail?.id} />
        </div>
      </div>
    </Link>
  );
}

export default LessonCard;
