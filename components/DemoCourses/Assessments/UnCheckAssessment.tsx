/* eslint-disable no-restricted-syntax */
/* eslint-disable max-len */
import {
 Card, Col, Image, Input, Rate, Row, Button, message, Spin,
} from 'antd';
import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useRouter } from 'next/router';
import { getUnAttemptedAssessmentById, attemptAssessment } from '../../../services/assessment';
 import getAssessmentCardStyle from '../../../utils/getAssessmentCardStyle';
import { useStore } from '../../../store/store';

function UnCheckAssessment() {
  const userRole = useStore((state: any) => state.userRole);
  const router = useRouter();
  const { i: assessmentId }: any = router.query;
  const queryClient = useQueryClient();

  const [ratings, setRatings] = useState<Record<number, number>>({});
  const [textAnswers, setTextAnswers] = useState<Record<number, string>>({});

  const { data, refetch } = useQuery(
    ['unattempted-assessment-by-id', assessmentId],
    () => getUnAttemptedAssessmentById(assessmentId),
    {
      enabled: !!assessmentId,
    },
  );

  const { mutate, isLoading } = useMutation(
    (assessmentData: any) => attemptAssessment(assessmentData),
    {
      onSuccess: (res: any) => {
         queryClient.invalidateQueries({ queryKey: ['get-un-attempted-Assessments'] });
        refetch();
        router.back();
        message.success(res?.message || 'Assessment submitted successfully.');
      },
      onError: (err: any) => {
        message.error(err?.response?.data.message);
      },
    },
  );

  const sortedQuestions = data?.assessment?.Assessment?.Questions
    ? [...data.assessment.Assessment.Questions].sort((a, b) => {
        const typeA = a.type;
        const typeB = b.type;

        // RATING types come first
        if (typeA === 'RATING' && typeB === 'QUESTION') return -1;
        if (typeA === 'QUESTION' && typeB === 'RATING') return 1;

        // Within same type, sort by sequence
        return a.sequence - b.sequence;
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

  const validateAnswers = () => {
    for (const question of sortedQuestions) {
      if (question.type === 'RATING') {
        if (!ratings[question.id] || ratings[question.id] === 0) {
          message.error('Please answer all the questions');
          return false;
        }
      } else if (question.type === 'QUESTION') {
        if (!textAnswers[question.id]?.trim()) {
          message.error('Please answer all the questions');
          return false;
        }
      }
    }
    return true;
  };

  const handleSubmit = () => {
    if (!validateAnswers()) {
      return;
    }

    const answers = sortedQuestions.map((q: any) => ({
      questionId: q?.id,
      shortAnswer: q?.type === 'RATING' ? ratings[q?.id] ?? 0 : textAnswers[q?.id] ?? '',
    }));

    mutate({
      answers,
      assessmentId: data?.assessment?.Assessment?.id,
      studentId: data?.assessment?.studentId,
      assessmentAttemptId: data?.assessment?.id,
    });
  };

  const isInProgress = data?.assessment?.status === 'IN_PROGRESS';

  const canEdit = (userRole === 'TEACHER' && isInProgress) || userRole !== 'ADMIN';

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

      {/* Assessment Score Section */}
      <div className="w-full border-b border-[#959595] pb-2 mb-4 text-[19px] font-semibold">
        Assessment Score
      </div>

      {isLoading ? (
        <Spin />
      ) : (
        <Row gutter={[16, 16]} className="pb-4">
          {sortedQuestions.map((question: any, index: number) => {
            const currentRating = isInProgress
              ? (ratings[question.id] || 0)
              : (question?.ratingValue || 0);

            return (
              <Col xs={24} md={12} key={question?.id}>
                <Card className="h-full rounded-lg" style={getAssessmentCardStyle(currentRating)}>
                  <div className="flex items-start gap-3">
                    <span className="font-medium break-words whitespace-normal">
                      {index + 1}
                      {'. '}
                      {question?.title}
                    </span>

                    {question?.type === 'RATING' && (
                      <Rate
                        value={currentRating}
                        disabled={!canEdit}
                        onChange={(value) => setRatings((prev) => ({ ...prev, [question.id]: value }))}
                        className="shrink-0"
                      />
                    )}
                  </div>

                  {question?.type === 'QUESTION' && (
                    <Input.TextArea
                      className="mt-2"
                      disabled={!canEdit}
                      rows={4}
                      placeholder="Describe any lesson that needs to be retaught"
                      value={isInProgress ? textAnswers[question.id] : (question?.textAnswer || '')}
                      onChange={(e) => setTextAnswers((prev) => ({
                        ...prev,
                        [question.id]: e.target.value,
                      }))}
                    />
                  )}
                </Card>
              </Col>
            );
          })}
        </Row>
      )}

      {/* Submit Section */}
      {userRole === 'TEACHER' && (
        <div className="flex justify-end pb-4 my-8">
          {isInProgress ? (
            <Button type="primary" loading={isLoading} onClick={handleSubmit}>
              Submit Assessment
            </Button>
          ) : (
            <div className="text-green-600 font-medium">Assessment submitted already</div>
          )}
        </div>
      )}
    </div>
  );
}

export default UnCheckAssessment;
