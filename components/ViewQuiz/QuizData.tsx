/* eslint-disable no-nested-ternary */
/* eslint-disable max-len */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import { useQuery } from 'react-query';
import { message } from 'antd';
import dayjs from 'dayjs';
import QuizReviewHeader from './QuizReviewHeader';
import QuizTabs, { QuizTabKey } from './QuizTabs';
import QuizCard from './QuizCard';
import SummaryPanel from './SummaryPanel';
import QuestionListTab from './QuestionListTab';
import { attempQuizGet } from '../../services/quiz';

// ---- helpers -------------------------------------------------------

function resolveFileUrl(url?: string | null): string | undefined {
  if (!url) return undefined;
  const normalized = url.replace(/\\/g, '/');
  return `${process.env.NEXT_PUBLIC_BACKEND_URL}/${normalized}`;
}

function getFullName(person?: { firstName?: string; lastName?: string }): string {
  if (!person) return '';
  return [person.firstName, person.lastName].filter(Boolean).join(' ');
}

// startedAt/endedAt come back null in the sample payload, so this
// degrades gracefully to a placeholder until the backend populates them.
function formatDuration(startedAt?: string | null, endedAt?: string | null): string {
  if (!startedAt || !endedAt) return '--:--';
  const seconds = dayjs(endedAt).diff(dayjs(startedAt), 'second');
  if (Number.isNaN(seconds) || seconds < 0) return '--:--';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${String(mins).padStart(2, '0')} : ${String(secs).padStart(2, '0')}`;
}

// ---------------------------------------------------------------------

function QuizData() {
  const router = useRouter();
  const { id, title }: any = router.query;
  const [activeTab, setActiveTab] = useState<QuizTabKey>('review');

  const { data } = useQuery(['get-attempted-quiz', id], () => attempQuizGet({ id }), {
    enabled: !!id,
    onError: (err: any) => {
      message.error(err?.response?.data?.message);
    },
  });

  const attempt = data?.data;
  const answers = attempt?.AnswerAttempts ?? [];

  // -- score / counts, all derived — the API doesn't return them flat --

  const totalQuestions = answers.length;

  const attemptedAnswers = useMemo(
    () => answers.filter((a: any) => a?.selectedAnswerId != null || a?.answer != null),
    [answers],
  );
  const attemptedQuestions = attemptedAnswers.length;
  const unansweredCount = totalQuestions - attemptedQuestions;

  const correctCount = useMemo(
    () => attemptedAnswers.filter((a: any) => (a?.obtainedMarks ?? 0) > 0).length,
    [attemptedAnswers],
  );
  const incorrectCount = useMemo(
    () => attemptedAnswers.filter((a: any) => (a?.obtainedMarks ?? 0) === 0).length,
    [attemptedAnswers],
  );

  const trueIncorrect = unansweredCount + incorrectCount;

  const totalMarks = useMemo(
    () => answers.reduce((sum: number, a: any) => sum + (a?.Question?.marks ?? 0), 0),
    [answers],
  );
  const obtainedMarks = useMemo(
    () => answers.reduce((sum: number, a: any) => sum + (a?.obtainedMarks ?? 0), 0),
    [answers],
  );
  const passPercentage = totalMarks > 0 ? Math.round((obtainedMarks / totalMarks) * 100) : 0;

  const totalTimeTaken = useMemo(() => {
    const totalSeconds = answers.reduce((sum: number, a: any) => {
      if (!a?.startedAt || !a?.endedAt) return sum;
      return sum + dayjs(a.endedAt).diff(dayjs(a.startedAt), 'second');
    }, 0);
    if (totalSeconds === 0) return '--:--:--';
    const hrs = Math.floor(totalSeconds / 3600);
    const mins = Math.floor((totalSeconds % 3600) / 60);
    const secs = totalSeconds % 60;
    return `${String(hrs).padStart(2, '0')} : ${String(mins).padStart(2, '0')} : ${String(secs).padStart(2, '0')}`;
  }, [answers]);

  const avgTimePerQuestion = totalTimeTaken === '--:--:--' || totalQuestions === 0
      ? '--:--'
      : formatDuration(answers[0]?.startedAt, answers[0]?.endedAt); // see note below

  // -- teacher rating: average across all ReceivedRatings' answer values --

  const ratingValues = useMemo(
    () => attempt?.Teacher?.User?.ReceivedRatings?.flatMap(
        (r: any) => r?.RatingAnswers?.map((ra: any) => ra?.value) ?? [],
      ) ?? [],
    [attempt],
  );
  const avgRating = ratingValues.length
    ? Number(
        (ratingValues.reduce((sum: number, v: number) => sum + v, 0) / ratingValues.length).toFixed(
          1,
        ),
      )
    : 0;
  const reviewsCount = attempt?.Teacher?.User?.ReceivedRatings?.length ?? 0;

  // -- question list rows --

  const questionListRows = useMemo(
    () => answers.map((quiz: any, index: number) => {
        const correctOption = quiz?.Question?.Options?.find((o: any) => o?.isCorrect);
        const isShortAnswer = quiz?.Question?.type === 'SHORT_QUESTION';
        const wasAttempted = quiz?.selectedAnswerId != null || quiz?.answer != null;
        const earnedPoints = quiz?.obtainedMarks ?? 0;
        const totalPoints = quiz?.Question?.marks ?? 0;

        return {
          id: quiz?.id ?? index,
          index: index + 1,
          question: quiz?.Question?.title,
          questionType: quiz?.Question?.type,
          wasAttempted,
          yourAnswer: !wasAttempted
            ? { label: 'Unanswered' }
            : isShortAnswer
              ? { label: quiz?.answer }
              : {
                  imageUrl: resolveFileUrl(quiz?.selectedAnswer?.Image?.url),
                  label: quiz?.selectedAnswer?.title,
                },
          correctAnswer: isShortAnswer
            ? { label: 'Manually Graded' }
            : {
                imageUrl: resolveFileUrl(correctOption?.Image?.url),
                label: correctOption?.title,
              },
          // null = unanswered, true/false = graded result
          isCorrect: wasAttempted ? earnedPoints > 0 : null,
          earnedPoints,
          totalPoints,
          timeTaken: formatDuration(quiz?.startedAt, quiz?.endedAt),
        };
      }),
    [answers],
  );

  return (
    <div className="flex flex-col gap-3 w-full min-w-0">
      <QuizReviewHeader
        studentName={getFullName(attempt?.Student)}
        avatarUrl={resolveFileUrl(attempt?.Student?.User?.File?.url)}
        lesson={title ?? `Quiz #${attempt?.quizId ?? ''}`}
        totalQuestions={totalQuestions}
        // attemptedQuestions={attemptedQuestions}
        submittedOn={
          attempt?.attemptedAt ? dayjs(attempt.attemptedAt).format('ddd DD MMMM YY h:mmA') : '—'
        }
        teacher={{
          name: getFullName(attempt?.Teacher),
          avatarUrl: resolveFileUrl(attempt?.Teacher?.User?.File?.url),
          rating: avgRating,
          reviewsCount,
        }}
        scoreObtained={obtainedMarks}
        scoreTotal={totalMarks}
        passPercentage={passPercentage}
      />

      <div className="w-full min-w-0 bg-white rounded-[10px] pb-4">
        <QuizTabs active={activeTab} onChange={setActiveTab} />

        {activeTab === 'review' && (
          <div className="flex flex-col gap-4 p-3 sm:p-4 md:p-5 minTabletlg:flex-row minTabletlg:items-start minTabletlg:gap-5">
            <div className="flex-1 min-w-0 w-full space-y-4">
              {answers.map((quiz: any, index: number) => (
                <QuizCard
                  key={quiz?.id ?? index}
                  index={index + 1}
                  question={quiz?.Question?.title}
                  earnedPoints={quiz?.obtainedMarks}
                  totalPoints={quiz?.Question?.marks}
                  isCorrect={
                    quiz?.selectedAnswerId != null || quiz?.answer != null
                      ? (quiz?.obtainedMarks ?? 0) > 0
                      : null
                  }
                  answer={quiz?.answer}
                  options={quiz?.Question?.Options?.map((opt: any) => ({
                    id: opt?.id,
                    label: opt?.title,
                    imageUrl: resolveFileUrl(opt?.Image?.url),
                    selected: quiz?.selectedAnswerId === opt?.id,
                    isCorrect: opt?.isCorrect,
                  }))}
                />
              ))}
            </div>

            <div className="w-full min-w-0 minTabletlg:w-[320px] minTabletlg:shrink-0 minTabletlg:sticky minTabletlg:top-4">
              <SummaryPanel
                correctCount={correctCount}
                incorrectCount={trueIncorrect}
                unansweredCount={unansweredCount}
                totalQuestions={totalQuestions}
                timeTaken={totalTimeTaken}
                avgTimePerQuestion={avgTimePerQuestion}
              />
            </div>
          </div>
        )}

        {activeTab === 'question-list' && (
          <QuestionListTab
            lessonTitle={title ?? `Quiz #${attempt?.quizId ?? ''}`}
            correctedCount={correctCount}
            incorrectedCount={trueIncorrect}
            rows={questionListRows}
            pageSize={8}
          />
        )}

        {activeTab === 'performance' && (
          <div className="p-[20px]">{/* Performance tab content */}</div>
        )}
      </div>
    </div>
  );
}

export default QuizData;
