import {
 Button, Col, Image, Row, Tooltip,
} from 'antd';
import React from 'react';
import { EyeFilled, PrinterFilled } from '@ant-design/icons';
import { useRouter } from 'next/router';
import { useQuery } from 'react-query';
import { getAttemptedAssessmentById } from '../../../services/assessment';
import { AssessmentTemplate } from './AssessmentTemplate';
import { getUserMe } from '../../../services/viewProfile';
import getCreatedBy from '../../../utils/getCreatedBy';

function AssessmentAttemptedCard({ index, cardData }: { index: any; cardData: any }) {
  const router = useRouter();
  const { data: getMe } = useQuery(['getMe'], () => getUserMe());
  const firstLetter = cardData?.Student.firstName
    ? cardData?.Student?.firstName?.charAt(0)?.toUpperCase()
    : '?';
  const { refetch } = useQuery({
    queryKey: ['attempted-assessment', cardData?.id],
    queryFn: () => getAttemptedAssessmentById({
        assessmentId: cardData?.id,
        studentId: cardData?.Student?.id,
        teacherId: cardData?.ReviewedBy?.id,
      }),
    enabled: false,
  });

  const handlePrint = async () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    // Show a loading state while fetching
    printWindow.document.write('<p>Loading...</p>');

    const res: any = await refetch();
    const answersList = res?.data?.assessment?.Answers || [];

    const sortedQuestions = [...answersList].sort((a, b) => {
      const typeA = a?.AssessmentQuestion?.type;
      const typeB = b?.AssessmentQuestion?.type;
      if (typeA === 'RATING' && typeB !== 'RATING') return -1;
      if (typeA !== 'RATING' && typeB === 'RATING') return 1;
      return (a?.AssessmentQuestion?.sequence ?? 0) - (b?.AssessmentQuestion?.sequence ?? 0);
    });

    const formatted = sortedQuestions?.map((item) => ({
      questionType: item?.AssessmentQuestion?.type === 'RATING' ? 'RATING' : 'TEXT',
      findQuestion: item?.AssessmentQuestion?.title,
      ratingValue: item?.ratingValue,
      textAnswer: item?.textAnswer,
    }));

    printWindow.document.write(
      AssessmentTemplate({
        answers: formatted,
        studentName: `${cardData?.Student.firstName} ${cardData?.Student.lastName}`,
      }),
    );
    printWindow.document.close();
    printWindow.onload = () => {
      printWindow.focus();
      printWindow.print();
      printWindow.close();
    };
  };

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
            <div className="h-[35px] w-[35px] aspect-square flex items-center justify-center rounded-full bg-primary_color text-[#fff] text-[18px] font-bold">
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
      {/* created by */}
      <Col span={3}>
        <div className="flex justify-center items-center gap-2 w-full h-full">
          <p className="!text-[16px] !leading-[18px] !font-medium !text-[#575759] truncate">
            {createdBy}
          </p>
        </div>
      </Col>
      <Col span={4}>
        <div className="flex justify-center items-center gap-2 w-full h-full">
          <p className="!text-[16px] !leading-[18px] !font-medium !text-[#575759]">
            {new Date(cardData?.updatedAt).toLocaleString('en-GB', {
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
      <Col span={4}>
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
      <Col span={3}>
        <div className="flex justify-center items-center gap-1 w-full h-full">
          {getMe?.role !== 'TEACHER' && getMe?.role !== 'LMS_MANAGER' && (
            <Button
              icon={<PrinterFilled className="!text-[#575759] !text-[18px]" />}
              className="!border-none shadow-none"
              onClick={handlePrint}
            />
          )}
          <Button
            icon={<EyeFilled className="!text-[#575759] !text-[18px]" />}
            className="!border-none shadow-none"
            onClick={() => router.push(
                `/attempted-assessments/assessments?i=${cardData?.id}&s=${cardData?.Student?.id}&t=${cardData?.ReviewedBy?.id}`,
              )}
          />
        </div>
      </Col>
    </Row>
  );
}

export default AssessmentAttemptedCard;
