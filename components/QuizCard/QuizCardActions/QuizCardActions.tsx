/* eslint-disable react/jsx-wrap-multilines */
import React from 'react';
import {
 Button, Image, message, Popover,
} from 'antd';
import { useMutation, useQueryClient } from 'react-query';
import { useRouter } from 'next/router';
import { deleteQuiz } from '../../../services/quiz';

function QuizCardActions({ quizId }: { quizId: number }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const getData: any = localStorage.getItem('toheeda-academy');
  const getMe = JSON.parse(getData);

  const { mutate } = useMutation(() => deleteQuiz(quizId), {
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ['get-all-quizzes'] });
      message.success(res?.message);
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message);
    },
  });

  const content = (
    <>
      <Button
        className="flex justify-start items-center cursor-pointer w-full gap-x-[10px] !border-none"
        onClick={(e) => {
          e?.preventDefault();
          e?.stopPropagation();
          router.push(`/quizzes/attempt-quiz?id=${quizId}`);
        }}
        tabIndex={0}
        role="button"
        icon={
          <Image
            src="/assets/icons/quizAttempt.png"
            preview={false}
            height={15}
            width={13}
          />
        }
      >
        <div className="flex justify-start items-center w-full text-gray-700 font-[600] text-[12px]">
          Attempt
        </div>
      </Button>
      {getMe?.User?.role !== 'TEACHER' && (
        <Button
          className="flex justify-start items-center cursor-pointer w-full gap-x-[10px] !border-none"
          onClick={(e) => {
            e?.preventDefault();
            e?.stopPropagation();
            mutate();
          }}
          tabIndex={0}
          role="button"
          icon={
            <Image
              src="/assets/icons/delete.png"
              preview={false}
              height={17}
              width={13}
            />
          }
        >
          <div className="flex justify-start items-center w-full text-gray-700 font-[600] text-[12px]">
            Delete
          </div>
        </Button>
      )}
    </>
  );

  return (
    <Popover content={content}>
      <Button
        className="flex justify-center cursor-pointer items-center w-[20px] h-[20px] !border-none"
        onClick={(e) => {
          e?.preventDefault();
          e?.stopPropagation();
        }}
        icon={
          <Image
            preview={false}
            src="/assets/icons/more_horiz.svg"
            alt="lesson-image"
            height="100%"
            width="100%"
          />
        }
      />
    </Popover>
  );
}

export default QuizCardActions;
