import React, { useState } from 'react';
import Head from 'next/head';
import { Button, message } from 'antd';
import { useMutation, useQuery } from 'react-query';
import { useRouter } from 'next/router';
import QuizCheckCard from '../../../components/QuizCheck/QuizCheckCard';
import Layout from '../../../components/Shared/Layout/Layout';
import { attempQuizCheck, attempQuizGet } from '../../../services/quiz';

function Index() {
  const router = useRouter();
  const { id }: any = router.query;
  const [marks, setMarks] = useState<any>({});

  const { mutate } = useMutation((quizMarks: any) => attempQuizCheck({ id, quizMarks }), {
    onSuccess: (res) => {
      message.success(res?.message);
      router.back();
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message);
    },
  });

  const { data } = useQuery(['get-attempted-quiz', id], () => attempQuizGet({ id }), {
    enabled: !!id,
    onError: (err: any) => {
      message.error(err?.response?.data?.message);
    },
  });

  const handleMarkChange = (quizId: any, mark: any) => {
    setMarks((prev:any) => ({
      ...prev,
      [quizId]: mark,
    }));
  };

  const handleSubmit = () => {
    // check if all questions have marks
    const answerAttempts = data?.data?.AnswerAttempts || [];

    const missingMarks = answerAttempts.some(
      (quiz: any) => quiz?.answer && (marks[quiz.id] === undefined || marks[quiz.id] === null),
    );

    if (missingMarks) {
      message.error('Please fill marks for all questions before submitting.');
      return;
    }

    const marksArray = Object.entries(marks).map(([quizId, mark]) => ({
      answerAttemptId: parseInt(quizId, 10), // added radix
      obtainedMarks: mark,
    }));
    mutate({ quizMarks: marksArray });
  };

  return (
    <Layout>
      <Head>
        <title>{`Check Quiz ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="bg-white py-10 px-5 h-full w-full rounded-[10px] overflow-auto">
        {data?.data?.AnswerAttempts?.map((quiz: any, index: number) => (
          <QuizCheckCard
            key={quiz?.id}
            quiz={{
              id: quiz?.id,
              index: index + 1,
              ques: quiz?.Question?.title,
              img: quiz?.Question?.Image?.url,
              obtainedNumber: quiz?.obtainedMarks,
              totalNumber: quiz?.Question?.marks,
              ...(!quiz?.answer
                ? {
                    options: quiz?.Question?.Options?.map((opt: any) => ({
                      id: opt?.id,
                      option: opt?.title,
                      image: opt?.Image?.url,
                      selected: quiz?.selectedAnswerId === opt?.id,
                      isCorrect: opt?.isCorrect,
                    })),
                  }
                : {
                    ans: quiz?.answer,
                  }),
            }}
            onMarkChange={handleMarkChange}
          />
        ))}
        <div className="w-full flex justify-end">
          <Button
            type="primary"
            loading={false}
            disabled={false}
            onClick={handleSubmit}
            className="!text-[14px] !font-medium !leading-[100%]"
          >
            Submit here
          </Button>
        </div>
      </div>
    </Layout>
  );
}

export default Index;
