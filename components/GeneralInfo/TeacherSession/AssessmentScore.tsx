/* eslint-disable no-restricted-syntax */
/* eslint-disable max-len */
import React, { useState } from 'react';
import {
 Rate, Row, Col, Card, Input, Button, Spin, message as antdMessage,
} from 'antd';
import { useMutation } from 'react-query';
import getAssessmentCardStyle from '../../../utils/getAssessmentCardStyle';
import { attemptAssessment } from '../../../services/assessment';
import { customMessage as message } from '../../Shared/CustomMessage/CustomMessage';

function AssessmentScore({ data, refetch, setActiveTab }: { data: any; refetch: any; setActiveTab: any }) {
  const ratingQuestions = data?.Assessment?.Questions || [];
  const [ratings, setRatings] = useState<Record<number, number>>({});
  const [textAnswers, setTextAnswers] = useState<Record<number, string>>({});

  const { mutate, isLoading } = useMutation(
    (assessmentData: any) => attemptAssessment(assessmentData),
    {
      onSuccess: (res: any) => {
        refetch();
        setActiveTab('1');
        antdMessage.success(res?.message || 'Assessment submitted successfully.');
      },
      onError: (err: any) => {
        message.error(err?.response?.data.message);
      },
    },
  );

  const sortedQuestions = [...ratingQuestions].sort((a: any, b: any) => {
    if (a.type === 'QUESTION' && b.type !== 'QUESTION') return 1;
    if (a.type !== 'QUESTION' && b.type === 'QUESTION') return -1;
    return 0;
  });

  const validateAnswers:any = () => {
    for (const question of sortedQuestions) {
      if (question?.type === 'RATING') {
        if (!ratings[question?.id] || ratings[question?.id] === 0) {
          message.error(`Please answer all the questions`);
          return false;
        }
      } else if (question?.type === 'QUESTION') {
        if (!textAnswers[question?.id]?.trim()) {
          message.error(`Please answer all the questions`);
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
      assessmentId: data?.Assessment?.id,
      studentId: data?.studentId,
      assessmentAttemptId: data?.id,
    });
  };

  return (
    <div className="session_scores">
      <div className="w-full border-b border-[#959595] pb-2 mb-4 text-[19px] font-semibold">
        Assessment Score
      </div>
      {isLoading ? (
        <Spin />
      ) : (
        <Row gutter={[16, 16]}>
          {sortedQuestions.map((question: any, index:number) => {
            const currentRating = ratings[question?.id] || 0;

            return (
              <Col xs={24} md={12} key={question?.id}>
                <Card className="h-full rounded-lg" style={getAssessmentCardStyle(currentRating)}>
                  <div className="flex items-start gap-3">
                    <span className="font-medium break-words whitespace-normal">
                      {index + 1}
                      :
                      {question?.title}
                    </span>

                    {question?.type === 'RATING' && (
                      <Rate
                        value={currentRating}
                        disabled={data.status !== 'IN_PROGRESS'}
                        onChange={(value) => setRatings((prev) => ({ ...prev, [question?.id]: value }))}
                        className="shrink-0"
                      />
                    )}
                  </div>

                  {question?.type === 'QUESTION' && (
                    <Input.TextArea
                      className="mt-2"
                      disabled={data.status !== 'IN_PROGRESS'}
                      rows={4}
                      placeholder="Describe any lesson that needs to be retaught"
                      value={textAnswers[question?.id]}
                      onChange={(e) => setTextAnswers((prev) => ({
                          ...prev,
                          [question?.id]: e?.target?.value,
                        }))}
                    />
                  )}
                </Card>
              </Col>
            );
          })}
        </Row>
      )}

      <div className="flex justify-end my-8">
        {data.status === 'IN_PROGRESS' ? (
          <Button type="primary" loading={isLoading} onClick={handleSubmit}>
            Submit Assessment
          </Button>
        ) : (
          <div className="text-green-600 font-medium">Assessment submitted</div>
        )}
      </div>
    </div>
  );
}

export default AssessmentScore;
