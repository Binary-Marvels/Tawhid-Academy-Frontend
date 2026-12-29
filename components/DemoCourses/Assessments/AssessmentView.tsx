import {
 Card, Col, Input, Rate, Row,
} from 'antd';
import React from 'react';
import { useQuery } from 'react-query';
import { useRouter } from 'next/router';
import getAssessmentCardStyle from '../../../utils/getAssessmentCardStyle';
import { getDemoCourseAssessmentById } from '../../../services/assessment';

function AssessmentView() {
  const router = useRouter();
  const { i: assessmentId }: any = router.query;

  const { data } = useQuery(
    ['assessment-by-id', assessmentId],
    () => getDemoCourseAssessmentById(assessmentId),
    {
      enabled: !!assessmentId,
    },
  );

  const sortedQuestions = data?.assessment?.Questions
    ? [...data.assessment.Questions].sort((a, b) => {
        // RATING first
        if (a.type === 'RATING' && b.type === 'QUESTION') return -1;
        if (a.type === 'QUESTION' && b.type === 'RATING') return 1;

        return a.sequence - b.sequence;
      })
    : [];

  return (
    <div className="w-full h-full space-y-4">
      <div className="w-full flex items-center">
        <h1>{data?.assessment?.title}</h1>
      </div>
      <Row gutter={[16, 16]}>
        {sortedQuestions?.map((question: any, index: number) => (
          <Col xs={24} md={12} key={question?.id}>
            <Card className="h-full rounded-lg" style={getAssessmentCardStyle(0)}>
              <div className="flex items-start gap-3">
                <span className="font-medium break-words whitespace-normal">
                  {index + 1}
                  {'. '}
                  {question.title}
                </span>

                {question.type === 'RATING' && (
                  <Rate value={0} disabled className="shrink-0" />
                )}
              </div>

              {question.type === 'QUESTION' && (
                <Input.TextArea className="mt-2" readOnly rows={4} value="" />
              )}
            </Card>
          </Col>
        ))}
      </Row>
    </div>
  );
}

export default AssessmentView;
