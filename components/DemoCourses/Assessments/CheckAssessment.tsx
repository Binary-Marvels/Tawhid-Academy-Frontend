/* eslint-disable max-len */
import {
 Card, Col, Image, Input, Rate, Row,
} from 'antd';
import React from 'react';
import { useQuery } from 'react-query';
import { useRouter } from 'next/router';
import { getAttemptedAssessmentById } from '../../../services/assessment';
 import getAssessmentCardStyle from '../../../utils/getAssessmentCardStyle';

function CheckAssessment() {
  const router = useRouter();
  const { i: assessmentId, s: studentId, t: teacherId }: any = router.query;

  const { data } = useQuery(
    ['attempted-assessment-by-id', assessmentId, studentId, teacherId],
    () => getAttemptedAssessmentById({ assessmentId, studentId, teacherId }),
    {
      enabled: !!assessmentId && !!studentId && !!teacherId,
    },
  );

  const sortedQuestions = data?.assessment?.Answers
    ? [...data.assessment.Answers].sort((a, b) => {
        const typeA = a.AssessmentQuestion.type;
        const typeB = b.AssessmentQuestion.type;

        // RATING types come first
        if (typeA === 'RATING' && typeB === 'QUESTION') return -1;
        if (typeA === 'QUESTION' && typeB === 'RATING') return 1;

        // Within same type, sort by sequence
        return a.AssessmentQuestion.sequence - b.AssessmentQuestion.sequence;
      })
    : [];

  const formatDateTime = (date?: string) => {
    if (!date) return 'N/A';
    return new Date(date).toLocaleString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="w-full h-full space-y-4">
      <div className="w-full flex items-center gap-4 mobile:flex-col">
        {/* Teacher Section */}
        <div className="w-full p-4 bg-indigo-50 rounded-lg border-2 border-indigo-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-full w-full max-h-8 max-w-8 flex justify-center items-center bg-indigo-500 p-2 rounded-full text-white uppercase">
              {data?.assessment?.ReviewedBy?.User?.File?.url ? (
                <Image
                  alt=""
                  preview={false}
                  src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${data?.assessment?.ReviewedBy?.User?.File?.url}`}
                />
              ) : (
                data?.assessment?.ReviewedBy?.firstName?.charAt(0) || 'T'
              )}
            </div>
            <h3 className="text-sm font-semibold text-indigo-900">Teacher</h3>
          </div>
          <Input
            readOnly
            value={
              `${data?.assessment?.ReviewedBy?.firstName || ''} ${
                data?.assessment?.ReviewedBy?.lastName || ''
              }`.trim() || 'N/A'
            }
            className="w-full px-4 py-2 border-1 border-indigo-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        {/* Student Section */}
        <div className="w-full p-4 bg-green-50 rounded-lg border-2 border-green-200">
          <div className="flex items-center gap-3 mb-2">
            <div className="h-full w-full max-h-8 max-w-8 flex justify-center items-center bg-green-500 p-2 rounded-full text-white uppercase">
              {data?.assessment?.Student?.User?.File?.url ? (
                <Image
                  alt=""
                  preview={false}
                  src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${data?.assessment?.Student?.User?.File?.url}`}
                />
              ) : (
                data?.assessment?.Student?.firstName?.charAt(0) || 'S'
              )}
            </div>
            <h3 className="text-sm font-semibold text-green-900">Student</h3>
          </div>
          <Input
            readOnly
            value={
              `${data?.assessment?.Student?.firstName || ''} ${
                data?.assessment?.Student?.lastName || ''
              }`.trim() || 'N/A'
            }
            className="w-full px-4 py-2 border-1 border-green-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
          />
        </div>
      </div>
      {/* Attempted Date & Time */}
      <div className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg flex items-center gap-2 text-sm text-gray-600">
        <span className="flex items-center gap-1">
          🕒
          {' '}
          <span className="font-medium">Attempted On:</span>
        </span>
        <span>{formatDateTime(data?.assessment?.updatedAt)}</span>
      </div>

      <Row gutter={[16, 16]} className="pb-6">
        {sortedQuestions.map((answer: any, index: number) => {
          // Use the actual ratingValue from the answer data
          const currentRating = answer?.ratingValue || 0;

          return (
            <Col xs={24} md={12} key={answer?.id}>
              <Card className="h-full rounded-lg" style={getAssessmentCardStyle(currentRating)}>
                <div className="flex items-start gap-3">
                  <span className="font-medium break-words whitespace-normal">
                    {index + 1}
                    {'. '}
                    {answer?.AssessmentQuestion?.title}
                  </span>

                  {answer?.AssessmentQuestion?.type === 'RATING' && (
                    <Rate value={currentRating} disabled className="shrink-0" />
                  )}
                </div>

                {answer?.AssessmentQuestion?.type === 'QUESTION' && (
                  <Input.TextArea
                    className="mt-2"
                    readOnly
                    rows={4}
                    value={answer?.textAnswer || ''}
                  />
                )}
              </Card>
            </Col>
          );
        })}
      </Row>
    </div>
  );
}

export default CheckAssessment;
