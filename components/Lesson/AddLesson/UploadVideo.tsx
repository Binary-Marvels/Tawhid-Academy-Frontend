/* eslint-disable no-nested-ternary */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/require-default-props */
import { CloseOutlined, UploadOutlined } from '@ant-design/icons';
import {
 Button, Form, Image, message, Spin, Upload,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useMutation } from 'react-query';
import { updateLessonDoc } from '../../../services/lesson';

export default function UploadVideo({
  form,
  setvideo,
  video,
  initialValues,
  refetch,
}: {
  form?: any;
  setvideo?: any;
  video?: any;
  initialValues?: any;
  refetch?: any;
}) {
  const [thumbnail, setThumbnail] = useState<string | null>(null);
  const [isInitialVideo, setIsInitialVideo] = useState(false);
  const [uploadingToUI, setUploadingToUI] = useState(false);
  const { mutate: addDoc, isLoading: AddVidLoading } = useMutation(
    (data: any) => updateLessonDoc({ id: initialValues?.lessonId, data }),
    {
      onSuccess: () => {
        refetch();
        message.success({
          content: 'Video Updated Successfully',
          style: {
            marginTop: '55px',
          },
        });
      },
      onError: (err: any) => {
        message.error({
          content: err?.response?.data.message || 'Could not upload the video',
          style: {
            width: 600,
            margin: 'auto',
            textAlign: 'center',
            marginTop: '55px',
          },
        });
      },
    },
  );

  const generateThumbnail = (file: File): Promise<void> => new Promise((resolve) => {
      const uploadedVideo = document.createElement('video');
      uploadedVideo.src = URL.createObjectURL(file);
      uploadedVideo.crossOrigin = 'anonymous';
      uploadedVideo.muted = true;
      uploadedVideo.playsInline = true;
      uploadedVideo.preload = 'auto';

      uploadedVideo.addEventListener('loadeddata', () => {
        uploadedVideo.currentTime = 1;
      });

      uploadedVideo.addEventListener('seeked', () => {
        const canvas = document.createElement('canvas');
        canvas.width = uploadedVideo.videoWidth;
        canvas.height = uploadedVideo.videoHeight;

        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(uploadedVideo, 0, 0, canvas.width, canvas.height);
          const imageDataUrl = canvas.toDataURL('image/png');
          setThumbnail(imageDataUrl);
        }
        URL.revokeObjectURL(uploadedVideo.src);
        resolve(); // <- this ensures the promise completes
      });
    });

  useEffect(() => {
    if (initialValues?.lessonVideo?.url && !video && !thumbnail) {
      const fullUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/${initialValues.lessonVideo.url}`;
      setThumbnail(fullUrl);
      setIsInitialVideo(true); // mark this as coming from initial values
    }
  }, [initialValues]);
  const handleBeforeUpload = async (file: File) => {
    setIsInitialVideo(false);
    setUploadingToUI(true); // show UI upload loading

    try {
      await generateThumbnail(file);
      setvideo(file);
      if (initialValues) {
        const formData = new FormData();
        formData.append('lessonVideo', file);
        addDoc(formData);
      }
    } finally {
      setUploadingToUI(false); // hide loading
    }
    return false; // don't upload
  };
  const removeImage = (value: any) => {
    value?.preventDefault();
    value?.stopPropagation();
    setThumbnail(null);
    setIsInitialVideo(false);

    form.setFieldsValue({ lessonVideo: undefined }); // <- clear illustration from form
  };
  return (
    <div className="flex justify-between items-center w-full border-[1px] border-solid border-gray-200 rounded-[10px]">
      <Form.Item
        name="lessonVideo"
        valuePropName="fileList"
        getValueFromEvent={(e) => e?.fileList}
        className="p-3"
      >
        {uploadingToUI ? (
          <Spin className="!w-[250px] !rounded-[10px] !max-h-[150px]" />
        ) : thumbnail ? (
          <div className="flex justify-center items-center h-full w-full rounded-[10px] relative object-cover">
            {isInitialVideo ? (
              <video
                src={thumbnail}
                className="!w-[250px] !rounded-[10px] !max-h-[150px]"
                muted
                playsInline
                preload="metadata"
                // eslint-disable-next-line no-return-assign
                onLoadedMetadata={(e) => (e.currentTarget.currentTime = 1)}
              />
            ) : (
              <Spin spinning={AddVidLoading}>
                <Image
                  src={thumbnail}
                  alt="lessonImg"
                  className="!-z-10 !w-[250px] !rounded-[10px] !max-h-[150px]"
                  preview={false}
                />
              </Spin>
            )}
            <Button
              type="link"
              onClick={(e) => removeImage(e)}
              className="flex justify-center items-center absolute !text-text_color hover:!text-[black] rounded-full w-[30px] h-[30px] bg-primary_color hover:!bg-primary_color top-2 right-2"
              icon={
                <CloseOutlined className="!text-white !text-[18px] !font-[700]" />
              }
            />
          </div>
        ) : (
          <Upload.Dragger
            accept="video/*"
            beforeUpload={handleBeforeUpload}
            showUploadList={false}
            style={{ padding: 0 }}
            multiple={false}
          >
            <div className="flex flex-col items-center">
              <p className="ant-upload-drag-icon">
                <UploadOutlined />
              </p>
            </div>
          </Upload.Dragger>
        )}
      </Form.Item>
      <p className="ant-upload-text font-semibold !mr-6">Upload Video</p>
    </div>
  );
}
