import { DeleteFilled } from '@ant-design/icons';
import { Image, message, Popconfirm } from 'antd';
import { useRouter } from 'next/router';
import React from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { deleteLibraryBook } from '../../services/library';

function LibraryActionButton({
  id,
  previousRoute,
}: {
  id: string | undefined;
  previousRoute: string;
}) {
  const queryClient = useQueryClient();
  const router = useRouter();

  const { mutate, isLoading } = useMutation(deleteLibraryBook, {
    onSuccess: ({ message: responseMessage }: { message: string }) => {
      message.success({
        content: responseMessage,
        style: {
          marginTop: '55px',
        },
      });
      queryClient.invalidateQueries({ queryKey: ['get-all-library-books'] });
      router.push(previousRoute);
      // router.push(`/courses`);
    },
    onError: (err: { response: { data: { message: string } } }) => {
      const errorMessage = err?.response?.data?.message || 'An error occurred';
      message.error({
        content: errorMessage,
        style: {
          width: 600,
          margin: 'auto',
          textAlign: 'center',
          marginTop: '55px',
        },
      });
    },
  });

  return (
    <div className="flex items-center gap-x-2">
      {/* Delete */}
      <Popconfirm
        title="Are you sure you want to delete this library book?"
        onConfirm={() => id && mutate(id)}
        okText="Yes"
        cancelText="No"
      >
        <button
          type="button"
          disabled={isLoading}
          className="flex justify-center items-center w-[30px] h-[30px] !border-none bg-[#C7C7CC] hover:!bg-red-600 rounded-md cursor-pointer transition-colors duration-300 ease-in-out"
          aria-label="Delete subject"
        >
          <DeleteFilled className="!text-[20px] !text-[#ffffff]" />
        </button>
      </Popconfirm>

      {/* Edit  */}
      <button
        type="button"
        disabled={isLoading}
        className="flex justify-center items-center w-[30px] h-[30px] !border-none bg-[#C7C7CC] hover:!bg-primary_color rounded-md cursor-pointer transition-colors duration-300 ease-in-out"
        aria-label="Edit subject"
        onClick={() => router.push(`/student-library/edit-book/?id=${id}`)}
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

export default LibraryActionButton;
