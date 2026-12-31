/* eslint-disable no-unsafe-optional-chaining */
import {
 Button, Col, Grid, Image, Progress, Row,
} from 'antd';
import React from 'react';

interface DataProps {
  avatar: string;
  name: string;
  progress: number;
  totalSlides: number;
  completedSlides: number;
  totalQuizzesAssigned: number;
  attemptedQuizzes: number;
}

const { useBreakpoint } = Grid;

function LessonStudentCard({ data }: { data: DataProps }) {
  const screens = useBreakpoint();
  // eslint-disable-next-line max-len
  const slideProgress = data?.totalSlides > 0 ? Math.round((data?.completedSlides / data?.totalSlides) * 100) : 0;

  return (
    <Row
      gutter={[12, 12]}
      className="my-2 p-4 border-[1px] border-solid border-[#8E8E93] rounded-[5px]"
    >
      <Col xxl={8} xl={8} lg={8} md={8} sm={8} xs={18}>
        <div className="flex justify-start items-center gap-2 h-full w-full">
          {data?.avatar ? (
            <Image
              height={45}
              width={45}
              src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${data?.avatar}`}
              preview={false}
              style={{
                width: 45,
                height: 45,
                borderRadius: '50%',
                objectFit: 'cover',
              }}
            />
          ) : (
            <div className="h-[45px] w-[45px] bg-primary_color text-white rounded-full uppercase text-[24px] font-bold flex justify-center items-center">
              {data?.name?.charAt(0)}
            </div>
          )}
          <p className="!text-[16px] !leading-[18px] !font-medium !text-[#575759]">{data?.name}</p>
        </div>
      </Col>
      <Col xxl={0} xl={0} lg={0} md={0} sm={0} xs={6}>
        <div className="flex justify-center items-center gap-2 h-full w-full">
          <Button className="w-[30px] flex justify-center items-center h-[23px] border-[1px] border-[#E5E5EA] rounded-[5px] !p-0 !bg-primary_color hover:!bg-primary_color">
            <Image height={8.9} width={15} src="/assets/icons/whiteEye.svg" preview={false} />
          </Button>
        </div>
      </Col>
      <Col xxl={4} xl={4} lg={4} md={4} sm={4} xs={6}>
        <div className="flex justify-center items-center gap-2 h-full w-full">
          <Progress
            type="circle"
            strokeColor="#F1AB16"
            size={30}
            format={() => ''}
            percent={slideProgress}
          />
          <span className="!text-[16px] !leading-[18px] !font-medium !text-[#575759]">
            {slideProgress}
            %
          </span>
        </div>
      </Col>

      <Col xxl={5} xl={5} lg={5} md={5} sm={5} xs={12}>
        <div
          className={`flex ${
            !screens.xs ? 'justify-center' : 'justify-end'
          } items-center gap-2 h-full w-full`}
        >
          <div className="flex justify-center items-center gap-2 h-full w-full">
            <p className="!text-[16px] !leading-[18px] !font-medium !text-[#575759]">
              {data?.completedSlides || 0}
              {' '}
              /
              {data?.totalSlides || 0}
            </p>
          </div>
        </div>
      </Col>

      <Col xxl={3} xl={3} lg={3} md={3} sm={3} xs={6}>
        <div className="flex justify-center items-center gap-2 h-full w-full">
          <p className="!text-[16px] !leading-[18px] !font-medium !text-[#575759]">
            {data?.attemptedQuizzes || 0}
            {' '}
            /
            {data?.totalQuizzesAssigned || 0}
          </p>
        </div>
      </Col>

      <Col xxl={4} xl={4} lg={4} md={4} sm={4} xs={0}>
        <div className="flex justify-center items-center gap-2 h-full w-full">
          <Button
            disabled
            icon={
              <Image height={8.9} width={15} src="/assets/icons/whiteEye.svg" preview={false} />
            }
            className="w-[30px] flex justify-center items-center h-[23px] border-[1px] border-[#E5E5EA] rounded-[5px] !p-0 !bg-primary_color hover:!bg-primary_color"
          />
        </div>
      </Col>
    </Row>
  );
}

export default LessonStudentCard;
