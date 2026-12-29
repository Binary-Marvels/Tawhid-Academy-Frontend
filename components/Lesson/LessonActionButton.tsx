import { DeleteFilled } from '@ant-design/icons';
import { Image, message, Popconfirm } from 'antd';
import { useRouter } from 'next/router';
import React from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { deleteLesson } from '../../services/lesson';

function LessonActionButton({
  id,
  previousRoute,
}: {
  id: string | string[] | undefined;
  previousRoute: string;
}) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { mutate, isLoading } = useMutation(() => deleteLesson(Number(id)), {
    onSuccess: (res: any) => {
      queryClient.invalidateQueries({
        queryKey: ['get-all-lessons', 'get-lesson-by-id'],
      });
      message.success(res?.message);
      router.push(previousRoute);
      // router.push('/lessons/add-lesson');
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message);
    },
  });

  return (
    <div className="flex items-center gap-x-2">
      {/* Delete */}
      <Popconfirm
        title="Are you sure you want to delete this Lesson?"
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
        onClick={() => router.push(`/lessons/edit-lesson?id=${id}`)}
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

export default LessonActionButton;
