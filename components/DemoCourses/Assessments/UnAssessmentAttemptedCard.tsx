import {
 Button, Col, Image, Row, Tag, Tooltip,
} from 'antd';
import React from 'react';
import { useRouter } from 'next/router';
import { EyeFilled } from '@ant-design/icons';
import moment from 'moment-timezone';
import { useStore } from '../../../store/store';
import getCreatedBy from '../../../utils/getCreatedBy';
import { statusColors } from '../../../utils/slotTypeColors';

function UnAssessmentAttemptedCard({ index, cardData }: { index: any; cardData: any }) {
  const role = useStore((state: any) => state.userRole);
  const router = useRouter();
  const firstLetter = cardData?.Student.firstName
    ? cardData?.Student.firstName?.charAt(0)?.toUpperCase()
    : '?';

  const createdBy = getCreatedBy(cardData);

  return (
    <Row
      gutter={[12, 12]}
      className={`my-2 px-2 border-[1px] border-solid rounded-[3px] relative h-[60px] ${
        index % 2 === 0 ? 'bg-[#FFC70026] border-[#FFC700]' : 'bg-[#FFFFFF] border-[#D5D7E0]'
      }`}
    >
      <Col span={4}>
        <div className="flex justify-start items-center gap-2 w-full h-full">
          {cardData?.picture ? (
            <Image
              src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${cardData?.Student?.User?.File?.url}`}
              alt={cardData?.Student?.User?.File?.mimeType || 'Student'}
              preview={false}
              className="rounded-full object-cover !h-[35px] !w-[35px]"
            />
          ) : (
            <div className="h-[35px] w-[35px] aspect-square flex items-center justify-center rounded-full bg-primary_color text-[#fff] text-[18px] font-bold flex-shrink-0">
              {firstLetter}
            </div>
          )}
          <div className="flex flex-col flex-1 min-w-0">
            <p className="!text-[16px] mobile:!text-[15px] !leading-[18px] mobile:!leading-[16px] !font-medium !text-[#575759]">
              {cardData?.Student.firstName}
              {' '}
              {cardData?.Student.lastName}
            </p>
          </div>
        </div>
      </Col>
      <Col span={3}>
        <div className="flex justify-center items-center gap-2 w-full h-full">
          <p className="!text-[16px] !leading-[18px] !font-medium !text-[#575759]">
            {cardData?.ReviewedBy?.firstName}
            {' '}
            {cardData?.ReviewedBy?.lastName}
          </p>
        </div>
      </Col>
      <Col span={3}>
        <div className="flex justify-center items-center gap-2 w-full h-full">
          <Tooltip title={cardData?.Assessment?.DemoCourse?.title}>
            <p className="!text-[16px] !leading-[18px] !font-medium !text-[#575759] truncate">
              {cardData?.Assessment?.DemoCourse?.title}
            </p>
          </Tooltip>
        </div>
      </Col>
      <Col span={3}>
        <div className="flex justify-center items-center gap-2 w-full h-full">
          <p className="!text-[16px] !leading-[18px] !font-medium !text-[#575759]">{createdBy}</p>
        </div>
      </Col>
      <Col span={3}>
        <div className="flex justify-center items-center gap-2 w-full h-full">
          {cardData?.Slot?.slotType ? (
            <Tag
              color={
                statusColors[cardData?.Slot?.status as keyof typeof statusColors]
                || statusColors.DEFAULT
              }
              className="font-bold"
            >
              {cardData.Slot.status?.replace(/_/g, ' ')}
            </Tag>
          ) : (
            <p className="!text-[16px] !leading-[18px] !font-medium !text-[#575759]">-</p>
          )}
        </div>
      </Col>
      <Col span={3}>
        <div className="flex justify-center items-center gap-2 w-full h-full">
          <p className="!text-[16px] !leading-[18px] !font-medium !text-[#575759]">
            {moment(cardData?.Slot?.addTimeStart).tz(cardData?.Slot?.timezone).format('DD MMM YYYY, hh:mm a')}
          </p>
        </div>
      </Col>
      <Col span={3}>
        <div className="flex justify-center items-center gap-2 w-full h-full">
          <p className="!text-[16px] !leading-[18px] !font-medium !text-[#575759]">
            {new Date(cardData?.createdAt).toLocaleString('en-GB', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
              hour12: true,
            })}
          </p>
        </div>
      </Col>
      <Col span={2}>
        <div className="flex justify-center items-center gap-1 w-full h-full">
          <Button
            icon={
              role !== 'TEACHER' ? (
                <EyeFilled className="!text-[#575759] !text-[18px]" />
              ) : (
                <Image
                  className="!h-[22px]"
                  preview={false}
                  alt="Assessment"
                  src="/assets/icons/assessmentAttempt.png"
                />
              )
            }
            className="!border-none shadow-none !bg-transparent"
            onClick={() => router.push(`/unattempted-assessments/unattempted?i=${cardData?.id}`)}
          />
        </div>
      </Col>
    </Row>
  );
}

export default UnAssessmentAttemptedCard;
