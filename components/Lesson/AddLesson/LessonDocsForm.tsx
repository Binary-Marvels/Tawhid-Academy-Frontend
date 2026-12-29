/* eslint-disable react/require-default-props */
import { CloseOutlined, UploadOutlined } from '@ant-design/icons';
import {
 Button, Form, Image, message, Spin, Upload,
} from 'antd';
import React, { useEffect, useState } from 'react';
import ImgCrop from 'antd-img-crop';
import { useMutation } from 'react-query';
import UploadVideo from './UploadVideo';
import LessonDocs from './LessonDocs';
import StudentNotes from './StudentNotes';
import { updateCourseIllustration } from '../../../services/courses';

export default function LessonDocsForm({
  form,
  setIllustration,
  illustration,
  setvideo,
  video,
  initialValues,
  refetch,
}: {
  form: any;
  setIllustration?: any;
  illustration?: any;
  setvideo?: any;
  video?: any;
  initialValues?: any;
  refetch?: any;
}) {
  const [imageUploaded, setImageUploaded] = useState<boolean>(false);
  const [previewSrc, setPreviewSrc] = useState<string | undefined>(undefined);
  const { mutate, isLoading: changeImgLoading } = useMutation(
    ({ fileId, formData }:
 { fileId: string; formData: FormData }) => updateCourseIllustration(fileId, formData),
    {
      onSuccess: (res: any) => {
        message.success(res?.message);
        refetch();
      },
      onError: (error: any) => {
        message.error(error?.response?.data.message);
      },
    },
  );
  const removeImage = (value: any) => {
    value?.preventDefault();
    value?.stopPropagation();
    setPreviewSrc(undefined);
    setImageUploaded(false);
    form.setFieldsValue({ illustration: undefined }); // <- clear illustration from form
  };

  const handleCrop = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewSrc(reader.result);
        setImageUploaded(true);
        form.setFieldsValue({ illustration: file }); // update the form
        if (initialValues) {
          const formData = new FormData();
          formData.append('file', file);

          mutate({ fileId: initialValues?.Illustration?.id, formData });
        }
        if (setIllustration) {
          setIllustration({ file });
        }
      }
    };
    reader.readAsDataURL(file);
  };

  useEffect(() => {
    if (illustration?.url) {
      setImageUploaded(true);
      setPreviewSrc(`${process.env.NEXT_PUBLIC_BACKEND_URL}/${illustration?.url}`);
    }
  }, [illustration]);

  return (
    <>
      <div className="grid tablet:grid-cols-1 grid-cols-2 gap-6 lessonDocForm ">
        <div className="flex justify-between items-center w-full border-[1px] border-solid border-gray-200 rounded-[10px]">
          <Form.Item
            name="illustration"
            valuePropName="fileList"
            getValueFromEvent={(e) => e?.fileList}
            className="p-3"
          >
            {imageUploaded || previewSrc ? (
              <div className="flex justify-center items-center h-full w-full rounded-[10px] relative object-cover">
                <Spin spinning={changeImgLoading}>
                  <Image
                    src={previewSrc}
                    alt="lessonImg"
                    className="!-z-10 !w-[250px] !rounded-[10px] !max-h-[150px]"
                    preview={false}
                  />
                </Spin>
                <Button
                  type="link"
                  onClick={(e) => removeImage(e)}
                  className="flex justify-center items-center absolute !text-text_color hover:!text-[black] rounded-full w-[30px] h-[30px] bg-primary_color hover:!bg-primary_color top-2 right-2"
                  icon={<CloseOutlined className=" !text-white !text-[18px] !font-[700]" />}
                />
              </div>
            ) : (
              <ImgCrop
                rotationSlider
                aspect={1}
                minZoom={0}
                onModalOk={(file: any) => handleCrop(file)}
              >
                <Upload.Dragger
                  accept="image/*"
                  // beforeUpload={() => false}
                  // onChange={onChangeImage}
                  multiple={false}
                  listType="picture-card"
                >
                  <p className="ant-upload-drag-icon">
                    <UploadOutlined />
                  </p>
                </Upload.Dragger>
              </ImgCrop>
            )}
          </Form.Item>
          <p className="ant-upload-text font-semibold !mr-6">Upload Image</p>
        </div>

        <UploadVideo
          form={form}
          video={video}
          setvideo={setvideo}
          refetch={refetch}
          initialValues={{
            lessonId: initialValues?.id,
            lessonVideo: initialValues?.LessonVideo,
          }}
        />
      </div>

      {/* Documents Upload */}
      <LessonDocs refetch={refetch} form={form} initialValues={initialValues} />
      <StudentNotes refetch={refetch} form={form} initialValues={initialValues} />
    </>
  );
}
