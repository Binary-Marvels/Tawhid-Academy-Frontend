import React, { useState } from 'react';
import {
  Button, Modal, Spin, message,
} from 'antd';
import { useQuery } from 'react-query';
import dayjs from 'dayjs';
import { TeacherEvaluation, getTeacherEvaluation } from '../../services/teacherEvaluation';
import { getLoginUser } from '../../utils/loginUser';
import downloadEvaluationPdf from './evaluationPdf';
import StarRating from './StarRating';
import {
  EVALUATION_STAFF_ROLES,
  formatEvaluationMonth,
  groupAnswers,
  isTextAnswer,
  scoreColor,
  userDisplayName,
  wasAmended,
} from './evaluationUtils';

interface TeacherEvaluationViewProps {
  evaluationId: number | null;
  onClose: () => void;
  onEdit: (evaluation: TeacherEvaluation) => void;
}

function TeacherEvaluationView({ evaluationId, onClose, onEdit }: TeacherEvaluationViewProps) {
  const { loginUserData, loginUserRole } = getLoginUser();
  const isStaff = EVALUATION_STAFF_ROLES.includes(loginUserRole || '');
  const [isDownloading, setIsDownloading] = useState(false);

  const { data, isLoading } = useQuery(
    ['teacher-evaluation', evaluationId],
    () => getTeacherEvaluation(evaluationId!),
    {
      enabled: !!evaluationId,
      refetchOnWindowFocus: false,
      onError: (err: any) => {
        message.error(err?.response?.data?.message || 'Could not open the evaluation.');
        onClose();
      },
    },
  );
  const evaluation: TeacherEvaluation | undefined = data?.evaluation;
  const canAmend = !!evaluation && evaluation.createdById === loginUserData?.id;
  const sections = groupAnswers(evaluation?.answers);

  const handleDownload = async () => {
    if (!evaluation) return;
    setIsDownloading(true);
    try {
      await downloadEvaluationPdf(evaluation);
    } catch (error) {
      message.error('Could not create the PDF.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Modal
      open={!!evaluationId}
      onCancel={onClose}
      width={760}
      title={<span className="text-[18px] font-semibold text-[#F1AB16]">Monthly Evaluation</span>}
      footer={(
        <div className="flex justify-end gap-2 flex-wrap">
          {isStaff && (
            <Button onClick={handleDownload} loading={isDownloading} disabled={!evaluation}>
              Download PDF
            </Button>
          )}
          {canAmend && (
            <Button onClick={() => onEdit(evaluation!)}>Amend</Button>
          )}
          <Button type="primary" className="!bg-[#F1AB16]" onClick={onClose}>
            Close
          </Button>
        </div>
      )}
    >
      <Spin spinning={isLoading}>
        {evaluation ? (
          <div className="max-h-[68vh] overflow-y-auto pr-2">
            <div className="grid grid-cols-3 gap-3 tablet:grid-cols-1 mb-3 text-[13px]">
              <div>
                <div className="text-[#6E6E73]">Teacher</div>
                <div className="font-semibold">{userDisplayName(evaluation.Teacher)}</div>
              </div>
              <div>
                <div className="text-[#6E6E73]">Level/Class</div>
                <div className="font-semibold">{evaluation.levelClass || '--'}</div>
              </div>
              <div>
                <div className="text-[#6E6E73]">Month</div>
                <div className="font-semibold">{formatEvaluationMonth(evaluation.month)}</div>
              </div>
            </div>

            {evaluation.maxTotal > 0 && (
              <div className="flex items-center justify-between rounded-[10px] bg-[#F4FBFA] px-4 py-3 mb-4">
                <span className="font-semibold text-[15px]">Total Score</span>
                <span
                  className="font-bold text-[22px]"
                  style={{ color: scoreColor(evaluation.totalScore, evaluation.maxTotal) }}
                >
                  {evaluation.totalScore}
                  {' '}
                  /
                  {' '}
                  {evaluation.maxTotal}
                </span>
              </div>
            )}

            {sections.map((section, index) => (
              <div key={section.sectionId} className="border border-solid border-[#E5E5EA] rounded-[10px] mb-3">
                <div className="flex justify-between items-center px-3 py-2 bg-[#FAFAFA] rounded-t-[10px]">
                  <span className="font-semibold text-[14px]">
                    {index + 1}
                    .
                    {' '}
                    {section.title}
                  </span>
                  {section.maxScore > 0 && (
                    <span
                      className="font-semibold text-[13px]"
                      style={{ color: scoreColor(section.score, section.maxScore) }}
                    >
                      {section.score}
                      {' '}
                      /
                      {' '}
                      {section.maxScore}
                    </span>
                  )}
                </div>
                {section.answers.map((answer) => (isTextAnswer(answer) ? (
                  <div
                    key={answer.questionId}
                    className="px-3 py-2 border-0 border-t border-solid border-[#F0F0F0] text-[13px]"
                  >
                    <div>
                      <span className="font-semibold">
                        {answer.title}
                        :
                      </span>
                      {' '}
                      {answer.description && (
                        <span className="text-[#6E6E73]">{answer.description}</span>
                      )}
                    </div>
                    <div className="mt-1 whitespace-pre-wrap text-[#2F2F2F]">{answer.text || '--'}</div>
                  </div>
                ) : (
                  <div
                    key={answer.questionId}
                    className="flex justify-between items-center gap-3 px-3 py-2 border-0 border-t border-solid border-[#F0F0F0] text-[13px] tablet:flex-col tablet:items-start"
                  >
                    <div>
                      <span className="font-semibold">
                        {answer.title}
                        :
                      </span>
                      {' '}
                      {answer.description && (
                        <span className="text-[#6E6E73]">{answer.description}</span>
                      )}
                    </div>
                    <StarRating count={answer.maxScore} value={answer.score} readOnly size={16} />
                  </div>
                )))}
              </div>
            ))}

            <div className="mt-4 text-[13px]">
              <div className="font-semibold mb-1">Key Strength</div>
              <div className="whitespace-pre-wrap text-[#2F2F2F]">{evaluation.keyStrength || '--'}</div>
            </div>
            <div className="mt-3 text-[13px]">
              <div className="font-semibold mb-1">Area for Improvement</div>
              <div className="whitespace-pre-wrap text-[#2F2F2F]">{evaluation.areaForImprovement || '--'}</div>
            </div>

            <div className="mt-4 text-[12px] text-[#6E6E73]">
              Evaluated by
              {' '}
              {userDisplayName(evaluation.CreatedBy)}
              {' '}
              on
              {' '}
              {dayjs(evaluation.createdAt).format('DD MMM YYYY')}
              {wasAmended(evaluation) && (
                <>
                  {' '}
                  (last updated
                  {' '}
                  {dayjs(evaluation.updatedAt).format('DD MMM YYYY')}
                  )
                </>
              )}
            </div>
          </div>
        ) : (
          <div className="min-h-[200px]" />
        )}
      </Spin>
    </Modal>
  );
}

export default TeacherEvaluationView;
