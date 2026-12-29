/* eslint-disable react/no-unescaped-entities */
// import { useRouter } from 'next/router';
import React from 'react';
import {
  Button, Divider, message, Spin,
} from 'antd';
// import { useQuery } from 'react-query';
import { DownloadOutlined } from '@ant-design/icons';
// import { getLesson } from '../../../services/lesson';
import { axios } from '../../../utils/axios';
import useLessonStore from '../../../store/lesson.store';

function GeneralInfoContent() {
  // const router = useRouter();
  // const { id } = router.query;

  // const { data: lessonData, isLoading } = useQuery(
  //   ['get-lesson-by-id-asd', id],
  //   () => getLesson(Number(id)),
  //   {
  //     onError: (err: any) => {
  //       message.error(err?.response?.data?.message);
  //     },
  //     enabled: !!id,
  //     refetchOnWindowFocus: false,
  //   },
  // );
  const lessonData = useLessonStore((s: any) => s.lessonData);
  const isLoading = useLessonStore((s: any) => s.isLoading);
  const handleDownload = async ({
    fileId,
    fileUrl,
  }: {
    fileId: any;
    fileUrl: string;
  }) => {
    try {
      const response = await axios.get(`/file/${fileId}`, {
        responseType: 'blob', // Important to receive binary file
      });

      const blob = new Blob([response.data], { type: response.data.type }); // Preserve MIME type
      const url = window.URL.createObjectURL(blob); // Create a URL for the blob
      const link = document.createElement('a');
      link.href = url;
      link.download = fileUrl?.split('-')?.[1] || 'download'; // Use a meaningful filename
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url); // Clean up the URL
    } catch (error: any) {
      message.error(`Download failed: ${error} `);
    }
  };

  return (
    <Spin spinning={isLoading}>
      <>
        <h1 className="mb-2 text-[38px] font-[600] text-text_color">
          Lesson Details:
        </h1>
        <div
          // eslint-disable-next-line react/no-danger
          dangerouslySetInnerHTML={{ __html: lessonData?.data?.detail }}
          className="font-[400] text-[20px] leading-[35px] !w-full general-info"
        />

        {lessonData?.data?.teacherNotes && (
          <div className="w-full">
            <Divider className="!border-t-[3px]" />
            <h1 className="mb-2 text-[38px] font-[600]">
              Teacher's Notes:
            </h1>
            <div
              // eslint-disable-next-line react/no-danger
              dangerouslySetInnerHTML={{
                __html: lessonData?.data?.teacherNotes,
              }}
              className="font-[400] text-[20px] leading-[35px] !w-full general-info"
            />
          </div>
        )}

        <div className="flex justify-around items-center gap-x-[20px] flex-wrap w-full">
          {(lessonData?.data?.Document?.length > 0
            || lessonData?.data?.StudentNotes?.length > 0) && (
              <Divider className="!border-t-[3px] mb-8" />
            )}
          {lessonData?.data?.Document?.length > 0 && (
            <div className="flex justify-start flex-col w-full max-w-[300px] ">
              <h1 className="text-[24px]  font-[600]">
                Documents
              </h1>
              <ul className="w-full  max-w-[300px] text-left">
                {lessonData?.data?.Document?.map((file: any) => (
                  <li
                    key={file?.id}
                    className="flex justify-between items-center border-b border-gray-300 py-1"
                  >
                    <span className="w-full truncate">
                      {file?.url?.split('-')?.[1]}
                    </span>
                    <Button
                      onClick={() => handleDownload({ fileId: file?.id, fileUrl: file?.url })}
                      className="!border-none"
                      icon={<DownloadOutlined className="!text-text_color" />}
                    />
                  </li>
                ))}
              </ul>
            </div>
          )}
          {lessonData?.data?.StudentNotes?.length > 0 && (
            <div className="flex justify-start flex-col w-full max-w-[300px] ">
              <h1 className="text-[24px] font-[600]">
                Student Notes
              </h1>
              <ul className="w-full max-w-[300px] text-left">
                {lessonData?.data?.StudentNotes?.map((file: any) => (
                  <li
                    key={file?.id}
                    className="flex justify-between items-center border-b border-gray-300 py-1"
                  >
                    <span className="w-full truncate">
                      {file?.url?.split('-')?.[1]}
                    </span>
                    <Button
                      onClick={() => handleDownload({ fileId: file?.id, fileUrl: file?.url })}
                      className="!border-none"
                      icon={<DownloadOutlined className="!text-text_color" />}
                    />
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* <p className="font-[400] text-[20px] leading-[40px] text-text_color">
            {lessonData?.data?.detail}
          </p> */}
        {/* </div> */}
      </>
    </Spin>
  );
}

export default GeneralInfoContent;
