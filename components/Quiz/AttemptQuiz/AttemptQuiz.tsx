/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-nested-ternary */
import {
 Button, Form, Input, message, Spin, Image as AntImage,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import TextQuestion from './TextQuestion';
import ImagesQuestion from './ImagesQuestion';
import { getQuizByAttemptId, quizAttempt } from '../../../services/quiz';
import ProgressBar from './ProgressBar';
import isArabic from '../../../utils/arabictext';

interface AttemptQuizProps {
  onQuizLoad?: (quiz: any) => void;
}

function AttemptQuiz({ onQuizLoad }: AttemptQuizProps) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { id, attemptId, r }: any = router.query;
  const [studentId, setStudentId] = useState<any>();
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [shortAnswer, setShortAnswer] = useState<string | null>(null);
  const [answers, setAnswers] = useState<
    {
      questionId: number;
      optionId?: number;
      shortAnswer?: string;
      questionType: string;
      startedAt?: string;
      endedAt?: string;
    }[]
  >([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [fontSize, setFontSize] = useState<number>(22);

  // Timing state
  const [quizStartedAt, setQuizStartedAt] = useState<string | null>(null);
  const [questionStartedAt, setQuestionStartedAt] = useState<string | null>(null);

  const handleZoomIn = () => setFontSize((prev: any) => Math.min(prev + 4, 60));
  const handleZoomOut = () => setFontSize((prev: any) => Math.max(prev - 4, 14));

  let isRetake: boolean = false;
  if (r) {
    isRetake = JSON.parse(r);
  }

  const { mutate, isLoading } = useMutation((data: any) => quizAttempt(data), {
    onSuccess: (res: any) => {
      message.success(res?.message);
      localStorage.removeItem(`${studentId}-${id}`);
      localStorage.removeItem(`${studentId}-${id}-startedAt`);
      // Make the session page reload its quizzes, so a quiz that was just submitted
      // is not offered again from cached data.
      queryClient.invalidateQueries();
      router.back();
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message);
    },
  });

  const { data: quizData } = useQuery(
    ['get-quiz-by-quizAttempt-id', attemptId],
    () => getQuizByAttemptId(Number(attemptId)),
    {
      enabled: !!attemptId,
      onSuccess: (res) => {
        setStudentId(res?.data?.quizAttempt?.Student?.id);
        onQuizLoad?.(res?.data?.quiz);
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
    },
  );

  const questions = quizData?.data?.quiz?.Question || [];
  const totalQuizzes = questions?.length;
  const currentQuestion = questions[currentIndex];

  // Dynamically resolve image source if provided at the question level
  // Note: Adjust the base URL path matching your platform setup configuration
  const IMAGE_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL || '';
  const questionImageUrl = currentQuestion?.Image?.url
    ? `${IMAGE_BASE_URL}/${currentQuestion.Image.url}`
    : currentQuestion?.imageUrl; // Fallback helper if key name varies

  useEffect(() => {
    if (!studentId) return;

    const quiz: any = localStorage.getItem(`${studentId}-${id}`);
    const quizLocalData = JSON.parse(quiz || '[]');

    setAnswers(quizLocalData);
    setCurrentIndex(quizLocalData.length < totalQuizzes ? quizLocalData.length : 0);

    // Restore (or start) the overall quiz timer so a page refresh doesn't reset it
    const storedStartedAt = localStorage.getItem(`${studentId}-${id}-startedAt`);
    const resolvedStartedAt = storedStartedAt || new Date().toISOString();
    if (!storedStartedAt) {
      localStorage.setItem(`${studentId}-${id}-startedAt`, resolvedStartedAt);
    }
    setQuizStartedAt(resolvedStartedAt);
  }, [studentId]);

  useEffect(() => {
    if (!currentQuestion) return;

    const existing = answers.find((ans) => ans.questionId === currentQuestion.id);
    setSelectedAnswer(existing?.optionId ?? null);
    setShortAnswer(existing?.shortAnswer ?? '');
    // Mark when this question became visible. If it was already answered before,
    // buildAnswer() below will still preserve its original startedAt.
    setQuestionStartedAt(new Date().toISOString());
  }, [currentIndex, currentQuestion]);

  const buildAnswer = () => {
    const existingAnswerIndex = answers.findIndex((ans) => ans.questionId === currentQuestion.id);
    const existingAnswer = existingAnswerIndex !== -1 ? answers[existingAnswerIndex] : null;
    const endedAt = new Date().toISOString();
    const startedAt = existingAnswer?.startedAt || questionStartedAt || endedAt;

    const newAnswer = currentQuestion.type === 'SHORT_QUESTION'
        ? {
            questionId: currentQuestion.id,
            shortAnswer: shortAnswer?.trim() || '',
            questionType: currentQuestion.type,
            startedAt,
            endedAt,
          }
        : {
            questionId: currentQuestion.id,
            optionId: selectedAnswer!,
            questionType: currentQuestion.type,
            startedAt,
            endedAt,
          };

    return { newAnswer, existingAnswerIndex };
  };

  const saveAnswerToState = () => {
    if (!currentQuestion) return;

    const { newAnswer, existingAnswerIndex } = buildAnswer();
    const updatedAnswers = [...answers];

    if (existingAnswerIndex !== -1) {
      updatedAnswers[existingAnswerIndex] = newAnswer;
    } else {
      updatedAnswers.push(newAnswer);
    }

    setAnswers(updatedAnswers);
    localStorage.setItem(`${studentId}-${id}`, JSON.stringify(updatedAnswers));
  };

  const handleNext = () => {
    saveAnswerToState();
    if (currentIndex < totalQuizzes - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  const handlePrevious = () => {
    if (currentIndex > 0) {
      saveAnswerToState();
      setCurrentIndex(currentIndex - 1);
    }
  };

  const quizSubmit = () => {
    const hasAnswer = currentQuestion?.type === 'SHORT_QUESTION' ? !!shortAnswer?.trim() : selectedAnswer !== null;

    if (!hasAnswer) {
      message.error('Please answer the question before finishing the quiz.');
      return;
    }

    const { newAnswer, existingAnswerIndex } = buildAnswer();
    const updatedAnswers = [...answers];

    if (existingAnswerIndex !== -1) {
      updatedAnswers[existingAnswerIndex] = newAnswer;
    } else {
      updatedAnswers.push(newAnswer);
    }

    const unansweredExists = questions.some((q: any) => {
      const ans = updatedAnswers.find((a) => a.questionId === q.id);
      if (!ans) return true;
      return q.type === 'SHORT_QUESTION'
        ? !ans.shortAnswer?.trim()
        : ans.optionId === undefined || ans.optionId === null;
    });

    if (unansweredExists) {
      message.error('Please answer all questions before finishing the quiz.');
      return;
    }

    const quizEndedAt = new Date().toISOString();

    const data = {
      quizId: Number(id),
      ...(!isRetake ? { quizAttemptId: Number(attemptId) } : {}),
      studentId,
      startedAt: quizStartedAt,
      endedAt: quizEndedAt,
      answers: updatedAnswers,
    };

    mutate({ data });
  };

  return (
    <Form className="pt-[1rem] attemptQuizForm h-full" disabled={isLoading || !studentId}>
      <Spin spinning={isLoading}>
        <div>
          <div className="quiz-attempt">
            <ProgressBar
              currentStep={currentIndex}
              totalQuestions={totalQuizzes}
              setCurrentIndex={setCurrentIndex}
              questions={questions}
              answers={answers}
            />
          </div>
          <div className="w-full flex justify-between items-end py-3">
            <p className="text-[18px] text-[#F1AB16]">
              Question No.
              {currentIndex + 1}
            </p>
            <div className="flex flex-row mobilesm:flex-col gap-2 quizSelector">
              <div className="flex items-center justify-end gap-2">
                <Button
                  onClick={handleZoomOut}
                  disabled={fontSize <= 14}
                  className="w-8 h-8 rounded-full flex items-center justify-center !text-white font-bold text-lg leading-none !bg-primary_color"
                  title="Zoom Out"
                >
                  −
                </Button>
                <span
                  className="text-xs font-medium text-[#858585]"
                  style={{
                    fontFamily: 'Montserrat, sans-serif',
                    minWidth: '36px',
                    textAlign: 'center',
                  }}
                >
                  {fontSize}
                  px
                </span>
                <Button
                  onClick={handleZoomIn}
                  disabled={fontSize >= 60}
                  className="w-8 h-8 rounded-full flex items-center justify-center !text-white font-bold text-lg leading-none !bg-primary_color"
                  title="Zoom In"
                >
                  +
                </Button>
              </div>
              <div className="flex flex-wrap gap-2 items-center">
                <div className="px-3 py-1.5 bg-[#F1AB16] text-white text-sm font-medium rounded-md shadow-sm">
                  Lesson:
                  {' '}
                  {quizData?.data?.lesson?.title || '--'}
                </div>
              </div>
              <div className="px-4 py-2 bg-[#F1AB161A] text-[#F1AB16] rounded-lg border border-[#F1AB16]">
                <span className="text-sm font-medium">Student: </span>
                <span className="font-semibold">
                  {quizData?.data?.quizAttempt?.Student
                    ? `${quizData.data.quizAttempt.Student.firstName} ${quizData.data.quizAttempt.Student.lastName}`
                    : 'Not Selected'}
                </span>
              </div>
            </div>
          </div>
          <div className="w-full bg-[#EEEFEF] h-[2px] my-2" />

          {/* Question Text Box Block */}
          <div className="flex flex-col gap-2 quizImgUploader py-3">
            <Input.TextArea
              disabled
              dir="ltr"
              value={currentQuestion?.title}
              className={`!bg-transparent !text-[#F1AB16] !font-[500] border-[0px] !min-h-[32px] max-h-[120px] overflow-auto !border-transparent rounded-[10px] !p-3 w-[70%] !text-left ${isArabic(currentQuestion?.title)}`}
              style={{
                lineHeight: 1.4,
                padding: '10px 11px',
                fontSize: '22px',
                textAlign: 'left',
                direction: 'ltr',
              }}
              autoSize={{ minRows: 1 }}
            />

            {/* Added: Question Image Placement Area directly beneath the Title Text Area */}
            {questionImageUrl && (
              <div className="mt-2 pl-3 max-w-[50%]">
                <AntImage
                  src={questionImageUrl}
                  alt="Question Media"
                  className="rounded-[10px] object-contain max-h-[300px] border border-solid border-[#EEEFEF]"
                  fallback="/assets/images/image-placeholder.png" // Clean fallback if the storage source encounters an error
                />
              </div>
            )}
          </div>

          <Form.Item>
            {currentQuestion?.type !== 'SHORT_QUESTION' ? (
              currentQuestion?.Options?.some((opt: any) => opt?.Image) ? (
                <ImagesQuestion
                  initialOptions={currentQuestion?.Options}
                  selectedAnswer={selectedAnswer}
                  setSelectedAnswer={setSelectedAnswer}
                />
              ) : (
                <TextQuestion
                  fontSize={fontSize}
                  initialOptions={currentQuestion?.Options}
                  selectedAnswer={selectedAnswer}
                  setSelectedAnswer={setSelectedAnswer}
                />
              )
            ) : (
              <Input.TextArea
                placeholder="Type Answer..."
                className="bg-[#F6F6F6] text-text_color !font-[400] border-[1px] h-full max-h-[120px] overflow-auto border-solid border-[#EEEFEF] rounded-[10px] !p-3 w-[70%]"
                style={{ fontSize: `${fontSize}px` }}
                value={shortAnswer || ''}
                onChange={(e) => setShortAnswer(e.target.value)}
                autoSize={{ minRows: 6 }}
              />
            )}
          </Form.Item>
          <div className="w-full flex justify-end gap-4 py-4">
            <Button onClick={handlePrevious} disabled={currentIndex === 0}>
              Previous
            </Button>
            {currentIndex !== totalQuizzes - 1 && (
              <Button
                onClick={handleNext}
                disabled={
                  currentQuestion?.type === 'SHORT_QUESTION'
                    ? !shortAnswer?.trim()
                    : selectedAnswer === null
                }
              >
                Next
              </Button>
            )}
            {currentIndex === totalQuizzes - 1 && (
              <Button
                onClick={quizSubmit}
                disabled={
                  !studentId
                  || (currentQuestion?.type === 'SHORT_QUESTION'
                    ? !shortAnswer?.trim()
                    : selectedAnswer === null)
                }
              >
                Save
              </Button>
            )}
          </div>
        </div>
      </Spin>
    </Form>
  );
}

AttemptQuiz.defaultProps = {
  onQuizLoad: undefined,
};

export default AttemptQuiz;
