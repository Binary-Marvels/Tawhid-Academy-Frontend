/* eslint-disable max-len */
import React, { useState } from 'react';
import { useRouter } from 'next/router';
import { useMutation, useQuery } from 'react-query';
import { Button, Image, message } from 'antd';
import { getLibraryBook } from '../../../services/library';
import StudentLibraryList from '../StudentLibraryList';
import HeaderDetail from '../../Shared/HeaderDetail/HeaderDetail';
import { useStore } from '../../../store/store';
import ChangeImage from '../../Shared/ChangeImage/ChangeImage';
import { newImageAdd, updateCourseIllustration } from '../../../services/courses';

function Library() {
  const router = useRouter();
  const { id } = router.query;
  const userRole = useStore((state: any) => state.userRole);
  const [fileList, setFileList] = useState<any[]>([]); // Add fileList state

  const {
    data,
    refetch,
    // isLoading,
  } = useQuery(['get-library-book-by-id', id], () => getLibraryBook({ id: id as string }), {
    onError: (err: any) => {
      message.error(err?.response?.data?.message);
    },
    enabled: !!id,
    refetchOnWindowFocus: false,
    cacheTime: 0,
    staleTime: 0,
    refetchOnMount: true,
  });

  const { mutate: uploadPhoto } = useMutation(
    (formData: any) => (data?.data?.Image?.id
      ? updateCourseIllustration(data?.data?.Image?.id, formData)
      : newImageAdd({ bookId: data?.data?.id, formData })),
    {
      onSuccess: (res: any) => {
        message.success(res?.message);
        refetch();
        setFileList([]);
      },
      onError: (error: any) => {
        message.error(error?.response?.data.message);
      },
    },
  );

  return (
    <div>
      <HeaderDetail id={id} title="Book" />

      <div>
        {data?.data?.Image?.url && (
          <div className="flex justify-center items-center w-full h-[300px] relative object-cover">
            <Image
              loading="lazy"
              src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${data?.data?.Image?.url}`}
              alt="img"
              preview={false}
              placeholder="blur"
              className="object-cover !h-[300px] w-full"
            />
            {userRole !== 'STUDENT' && (
              <div className="flex justify-center items-center absolute bottom-3 right-3">
                <ChangeImage
                  fileList={fileList}
                  uploadButtonMutate
                  uploadImg={uploadPhoto}
                  setFileList={setFileList}
                  aspect={4 / 1}
                  imageUrlFromBackend={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${data?.data?.Image?.url}`}
                />
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-5 p-4">
        <h1 className="text-[32px] font-semibold leading-[42px]">
          {data?.data?.title || 'Book Title'}
        </h1>
        <p className="text-[20px] font-normal leading-[35px] text-[#625B71]">
          {data?.data?.description || 'Book Description'}
        </p>

        {userRole === 'STUDENT' && (
          <Button
            type="primary"
            className="!text-[14px] !font-medium !leading-[100%] !text-[#FFFFFF] w-fit"
            href={`/student-library/library/read-book?id=${id}`}
          >
            Start Reading
          </Button>
        )}

      </div>

      <h2 className="mt-6 mx-6 text-[16px]">Most Popular</h2>
      <StudentLibraryList pagination={false} totalItems={6} skipItemId={Number(id)} isPopular />
    </div>
  );
}

export default Library;
