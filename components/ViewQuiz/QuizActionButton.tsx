import { DeleteFilled } from '@ant-design/icons';
import { Image, message, Popconfirm } from 'antd';
import { useRouter } from 'next/router';
import React from 'react';
import { useMutation } from 'react-query';
import { deleteQuiz } from '../../services/quiz';

function QuizActionButton({
  id,
  previousRoute,
}: {
  id: string | string[] | undefined;
  previousRoute: string;
}) {
  const router = useRouter();

  const { mutate, isLoading } = useMutation(() => deleteQuiz(Number(id)), {
    onSuccess: (res) => {
      message.success(res?.data?.message);
      router.push(previousRoute);
      // router.back();
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message);
    },
  });

  return (
    <div className="flex items-center gap-x-2">
      {/* Delete */}
      <Popconfirm
        title="Are you sure you want to delete this Quiz?"
        onConfirm={() => mutate()}
        okText="Yes"
        cancelText="No"
      >
        <button
          type="button"
          disabled={isLoading}
          className="flex justify-center items-center w-[30px] h-[30px] !border-none bg-[#C7C7CC] hover:bg-red-600 rounded-md cursor-pointer transition-colors duration-300 ease-in-out"
          aria-label="Delete subject"
        >
          <DeleteFilled className="!text-[20px] !text-[#ffffff]" />
        </button>
      </Popconfirm>

      {/* Edit  */}
      <button
        type="button"
        disabled={isLoading}
        className="flex justify-center items-center w-[30px] h-[30px] !border-none bg-[#C7C7CC] hover:bg-primary_color rounded-md cursor-pointer transition-colors duration-300 ease-in-out"
        aria-label="Edit subject"
        onClick={() => router.push(`/quizzes/edit-quiz?id=${id}`)}
      >
        <Image
          alt="edit"
          preview={false}
          src="/assets/icons/header_edit.svg"
          className="cursor-pointer"
        />
      </button>
    </div>
  );
}

export default QuizActionButton;
