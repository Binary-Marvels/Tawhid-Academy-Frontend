/* eslint-disable react/require-default-props */
import {
  Button,
  Col,
  Image,
  message,
} from 'antd';
import { FilePdfOutlined } from '@ant-design/icons';
import React from 'react';
import { useMutation } from 'react-query';
import { saveLibraryBook, unsaveLibraryBook } from '../../services/library';
import { queryClient } from '../../pages/_app';
import { useStore } from '../../store/store';

function StudentLibraryCard({
  id,
  image,
  title,
  description = '',
  isSaved = false,
  fileUrl = '',
}: {
  id: number;
  image: string;
  title: string;
  description?: string;
  isSaved?: boolean;
  fileUrl?: string;
}) {
  const userRole = useStore((state: any) => state.userRole);
  const { mutate: saveBook, isLoading: saveLoading } = useMutation({
    mutationFn: () => saveLibraryBook(id),
    onSuccess: ({ message: responseMessage }: { message: string }) => {
      message.success({
        content: responseMessage,
        style: {
          marginTop: '55px',
        },
      });
      queryClient.invalidateQueries({ queryKey: ['get-all-library-books'] });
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

  const { mutate: unsaveBook, isLoading: unsaveLoading } = useMutation({
    mutationFn: () => unsaveLibraryBook(id),
    onSuccess: ({ message: responseMessage }: { message: string }) => {
      message.success({
        content: responseMessage,
        style: {
          marginTop: '55px',
        },
      });
      queryClient.invalidateQueries({ queryKey: ['get-all-library-books'] });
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

  const handleShowPdf = () => {
    if (fileUrl) {
      window.open(`${process.env.NEXT_PUBLIC_BACKEND_URL}/${fileUrl}`, '_blank', 'noopener,noreferrer');
    } else {
      message.error('No PDF file found for this book');
    }
  };

  return (
    <Col xxl={6} xl={8} lg={8} md={12} sm={12} xs={24}>
      <div className="mx-3 h-full flex flex-col gap-3 border-[1px] border-solid border-[#8E8E93] rounded-[10px] p-2">
        {/* Image container with bookmark icon */}
        <div className="relative w-full h-[160px] text-center">
          <Image
            preview={false}
            src={image || '/assets/images/dummy.jpg'}
            className="!h-[160px] !w-full !rounded-[10px] object-cover"
            style={{ objectFit: 'cover' }}
          />
          {userRole === 'STUDENT' && (
            <div className={`absolute top-2 right-2 bg-[#FF6633] rounded-md w-[28px] h-[28px] flex items-center justify-center cursor-pointer ${unsaveLoading || saveLoading ? 'pointer-events-none opacity-50' : ''}`}>
              {isSaved ? (
                <Image
                  src="/assets/icons/savedLibraryWhite.svg"
                  alt="Bookmark"
                  className="w-full!"
                  preview={false}
                  onClick={() => unsaveBook()}
                />
              ) : (
                <Image
                  src="/assets/icons/savedLibraryOutlined.svg"
                  alt="Bookmark"
                  className="!h-[17px]"
                  preview={false}
                  onClick={() => saveBook()}
                />
              )}

            </div>
          )}

        </div>
        <div className="h-full flex flex-col justify-between gap-3 px-2 pb-2">
          <div className="flex flex-col gap-3">
            <h3 className="text-[14px] font-normal leading-[18px] truncate">{title}</h3>
            {description && (
              <p className="text-[10px] font-normal leading-[16px] text-text_black_70 line-clamp-3">
                {description}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-2">
            {description && (
              <Button
                type="primary"
                href={`/student-library/library?id=${id}`}
                className="!text-[14px] !font-medium !leading-[100%] !text-[#FFFFFF]"
              >
                Read More
              </Button>
            )}
            {userRole !== 'STUDENT' && (
              <Button
                icon={<FilePdfOutlined />}
                onClick={handleShowPdf}
                disabled={!fileUrl}
                className="!text-[14px] !font-medium !leading-[100%]"
              >
                Show PDF
              </Button>
            )}
          </div>
        </div>
      </div>
    </Col>
  );
}

export default StudentLibraryCard;
