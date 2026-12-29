// RateTeacherModal.tsx
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable react/require-default-props */
import React, { useState, useEffect } from 'react';
import {
 Modal, Button, Rate, Input, message,
} from 'antd';
import { useInfiniteQuery, useMutation, useQueryClient } from 'react-query';
import { submitTeacherRating } from '../../services/rating';
import { getRatingQuestions } from '../../services/ratingQuestions';
import TeacherSelect from '../Shared/TeacherSelect/TeacherSelect';

const { TextArea } = Input;

interface Question {
  id: number;
  label: string;
}

interface QuestionRowProps {
  q: Question;
  rating: number;
  onRate: (id: number, value: number) => void;
  disabled?: boolean;
}

interface RateTeacherModalProps {
  open: boolean;
  onClose: () => void;
  readOnly?: boolean;
  readOnlyAnswers?: { id: number; question: string; value: number }[];
  readOnlyComment?: string;
  title?: string;
  subtitle?: string;
}

interface Answer {
  questionId: number;
  value: number;
}

interface SubmitTeacherRatingPayload {
  toUserId?: string;
  answers: Answer[];
  comment: string;
}

function QuestionRow({
 q, rating, onRate, disabled,
}: QuestionRowProps) {
  return (
    <div className="flex flex-col justify-between flex-1 min-w-0">
      <p className="m-0 font-roboto font-normal text-[14px] leading-[16px] text-[#202224]">
        {q.label}
      </p>

      <div className="flex flex-row items-center px-5 py-[6px] h-[40px] bg-[rgba(239,241,249,0.6)] border border-[#D5D7E0] rounded-[5px]">
        <Rate
          value={rating}
          onChange={(val: number) => !disabled && onRate(q.id, val)}
          disabled={disabled}
          className="text-[20px] [&_.ant-rate-star]:mr-[10px]"
          style={{ color: '#FFD540' }}
        />
      </div>
    </div>
  );
}

export default function RateTeacherModal({
  open,
  onClose,
  readOnly = false,
  readOnlyAnswers = [],
  readOnlyComment = '',
  title,
  subtitle,
}: RateTeacherModalProps) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [ratings, setRatings] = useState<Record<number, number>>({});
  const [comment, setComment] = useState<string>('');
  const [errorMessage, setErrorMessage] = useState<string>('');
  const queryClient = useQueryClient();

  // Teacher selection state (moved in from the card)
  const [teacherId, setTeacherId] = useState<number | null>(null);
  const [teacherName, setTeacherName] = useState<string>('');
  const [userId, setUserId] = useState<string>('');
  const [isRating, setIsRating] = useState<boolean>(false);

  useInfiniteQuery(['get-all-rating-questions'], () => getRatingQuestions(), {
    enabled: !readOnly,
    onSuccess: (data) => {
      const mappedQuestions: Question[] = data?.pages
          ?.map((page: any) => page?.data)
          ?.flat()
          ?.map((q: any) => ({ id: q.id, label: q.question })) || [];
      setQuestions(mappedQuestions);

      const defaultRatings: Record<number, number> = Object.fromEntries(
        mappedQuestions.map((q) => [q.id, 0]),
      );
      setRatings(defaultRatings);
      queryClient.refetchQueries({
        queryKey: ['get-all-teachers'],
      });
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message || 'Failed to fetch questions');
    },
    keepPreviousData: true,
    refetchOnWindowFocus: false,
  });

  const displayQuestions: Question[] = readOnly
    ? readOnlyAnswers.map((a) => ({ id: a.id, label: a.question }))
    : questions;

  const displayRatings: Record<number, number> = readOnly
    ? Object.fromEntries(readOnlyAnswers.map((a) => [a.id, a.value]))
    : ratings;

  // Reset modal on close
  useEffect(() => {
    if (!open && !readOnly) {
      const defaultRatings: Record<number, number> = Object.fromEntries(
        questions.map((q) => [q.id, 0]),
      );
      setRatings(defaultRatings);
      setComment('');
      setErrorMessage('');
      setTeacherId(null);
      setTeacherName('');
      setUserId('');
      setIsRating(false);
    }
  }, [open, questions, readOnly]);

  const handleRate = (id: number, value: number) => {
    setRatings((prev) => ({ ...prev, [id]: value }));
    setErrorMessage('');
  };

  const { mutate, isLoading } = useMutation(
    (data: SubmitTeacherRatingPayload) => submitTeacherRating(data),
    {
      onSuccess: async (response: any) => {
        const responseMessage = response?.message || 'Updated successfully';
        onClose();
        message.success({
          content: responseMessage,
          style: {
            marginTop: '55px',
          },
        });
      },
      onError: (err: { response: { data: { message: string } } }) => {
        const errMsg = err?.response?.data?.message || 'An error occurred';
        setErrorMessage(errMsg);
      },
    },
  );

  const canSubmit = !!teacherId && !isRating && !isLoading;

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={1082}
      centered
      closable={false}
      style={{ maxWidth: '95vw' }}
      styles={{
        body: { padding: '28px 24px 0 24px' },
        content: { borderRadius: '12px', padding: 0 },
      }}
    >
      <div className="tabletlg:overflow-y-auto tabletlg:max-h-[calc(85vh-140px)]">
        {/* Header */}
        <div className="flex flex-col items-center gap-3 mb-8">
          <h2 className="text-center m-0 font-inter font-medium text-[25px] leading-[30px] text-[#45464E]">
            {title ?? 'Rate Your Teacher'}
          </h2>

          <p className="text-center m-0 font-roboto font-normal text-[16px] leading-[28px] text-[#202224] opacity-90 max-w-[799px]">
            {subtitle ?? (
              <>
                Please rate teacher&apos;s performance based on the below questions. This will help
                the teacher understand the areas of improvements and you will receive a better
                learning experience.
              </>
            )}
          </p>
        </div>

        {/* Teacher Select (only when submitting a new rating) */}
        {!readOnly && (
          <div className="mb-6 max-w-[360px] mx-auto w-full">
            <p className="m-0 mb-1 font-roboto font-normal text-[13px] text-[#202224]">
              Select Teacher
            </p>
            <TeacherSelect
              teacherId={teacherId}
              setTeacherId={setTeacherId}
              teacherName={teacherName}
              setTeacherName={setTeacherName}
              setUserId={setUserId}
              filter="STUDENT"
              className="w-full border-[#D1D1D6] rounded-[5px] h-[38px]"
              setIsRating={setIsRating}
            />

            {isRating && teacherName && (
              <div className="flex items-start gap-[10px] bg-green-50 border border-green-200 rounded-[10px] px-[14px] py-[12px] mt-2">
                <div className="mt-[2px] flex-shrink-0">
                  <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                    <circle
                      cx="9"
                      cy="9"
                      r="8.5"
                      fill="#27500A"
                      fillOpacity="0.12"
                      stroke="#3B6D11"
                    />
                    <path
                      d="M5.5 9.2l2.3 2.3 4.5-4.5"
                      stroke="#3B6D11"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
                <div>
                  <p className="text-[13px] font-medium text-green-900 m-0">Already reviewed!</p>
                  <p className="text-[12px] text-green-700 mt-1 mb-0 leading-relaxed">
                    You&apos;ve already shared your experience with
                    {' '}
                    <strong>{teacherName}</strong>
                    .
                    Thank you for your feedback!
                  </p>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Questions Grid */}
        <div className="flex flex-col gap-5 mb-6">
          <div className="flex flex-row tabletlg:flex-col gap-4">
            {displayQuestions.slice(0, 2).map((q) => (
              <QuestionRow
                key={q.id}
                q={q}
                rating={displayRatings[q.id] ?? 0}
                onRate={handleRate}
                disabled={readOnly || isRating || !teacherId}
              />
            ))}
          </div>
          <div className="flex flex-row tabletlg:flex-col gap-4">
            {displayQuestions.slice(2, 4).map((q) => (
              <QuestionRow
                key={q.id}
                q={q}
                rating={displayRatings[q.id] ?? 0}
                onRate={handleRate}
                disabled={readOnly || isRating || !teacherId}
              />
            ))}
          </div>
          <div className="flex flex-row tabletlg:flex-col gap-4">
            {displayQuestions.slice(4, 6).map((q) => (
              <QuestionRow
                key={q.id}
                q={q}
                rating={displayRatings[q.id] ?? 0}
                onRate={handleRate}
                disabled={readOnly || isRating || !teacherId}
              />
            ))}
          </div>
        </div>

        {/* Text Area */}
        {readOnly && readOnlyComment && (
          <TextArea
            readOnly
            value={readOnlyComment}
            rows={4}
            className="!bg-[rgba(239,241,249,0.6)] !border-[#D5D7E0] !rounded-[4.5px] font-roboto text-[14px] text-[#625B71] resize-none mb-4 w-full"
          />
        )}
        {!readOnly && (
          <TextArea
            placeholder="Write anything for your teacher here........"
            value={comment}
            onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setComment(e.target.value)}
            rows={4}
            disabled={isRating || !teacherId}
            className="!bg-[rgba(239,241,249,0.6)] !border-[#D5D7E0] !rounded-[4.5px] font-roboto text-[14px] text-[#625B71] resize-none mb-4 w-full"
          />
        )}
      </div>

      {/* Popup Error - Fixed center of screen */}
      {errorMessage && (
        <div className="fixed inset-0 z-[99999] flex items-center justify-center">
          <div className="absolute inset-0 bg-black/30" onClick={() => setErrorMessage('')} />

          <div className="relative bg-white rounded-[12px] shadow-2xl w-[420px] max-w-[90vw] overflow-hidden">
            <div className="h-[6px] w-full bg-red-500" />

            <div className="px-6 py-6 flex flex-col items-center gap-4">
              <div className="flex items-center justify-center w-16 h-16 bg-red-100 rounded-full">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  className="h-8 w-8 text-red-500"
                  viewBox="0 0 20 20"
                  fill="currentColor"
                >
                  <path
                    fillRule="evenodd"
                    d="M18 10A8 8 0 11 2 10a8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>

              <h3 className="m-0 font-inter font-semibold text-[18px] text-[#202224]">
                Already Rated
              </h3>

              <p className="m-0 font-roboto text-[14px] text-[#625B71] text-center leading-[22px]">
                {errorMessage}
              </p>

              <Button
                type="primary"
                onClick={() => {
                  setErrorMessage('');
                  onClose();
                }}
                className="w-full !h-[42px] !bg-red-500 hover:!bg-red-600 !border-none !rounded-[6px] font-roboto font-semibold text-[15px] text-white mt-1"
              >
                OK, Got it
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Buttons */}
      <div className="pt-4 pb-7">
        {readOnly ? (
          <Button
            type="primary"
            onClick={onClose}
            className="w-full !h-[45px] !bg-[#137451] !border-none !rounded-[4.5px] font-roboto font-semibold text-[16px] text-white"
          >
            Close
          </Button>
        ) : (
          <div className="flex flex-row gap-6">
            <Button
              onClick={onClose}
              className="flex-1 !h-[45px] !bg-[rgba(239,241,249,0.6)] !border-[#D5D7E0] !rounded-[4.5px] font-inter font-medium text-[16px] text-[#45464E]"
            >
              Cancel Rating
            </Button>

            <Button
              type="primary"
              onClick={() => {
                const answersArray = Object.entries(ratings).map(([id, value]) => ({
                  questionId: Number(id),
                  value,
                }));

                mutate({
                  toUserId: userId,
                  answers: answersArray,
                  comment,
                });
              }}
              disabled={!canSubmit}
              className="flex-1 !h-[45px] !bg-[#137451] !border-none !rounded-[4.5px] font-roboto font-semibold text-[16px] text-white"
            >
              Submit Rating
            </Button>
          </div>
        )}
      </div>
    </Modal>
  );
}
