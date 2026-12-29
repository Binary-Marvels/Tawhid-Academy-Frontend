/* eslint-disable no-nested-ternary */
import { CloseOutlined } from '@ant-design/icons';
import {
 Button, Form, Image, message, Spin, Upload,
} from 'antd';
import ImgCrop from 'antd-img-crop';
import React, { useEffect, useState } from 'react';
import { useMutation } from 'react-query';
 import { updateCourseIllustration } from '../../../services/courses';

function LmsImageUploader({
  setIllustration,
  illustration,
  isUpdate,
  refetch,
  illustrationId,
  aspectRatio,
}: any) {
  const [form] = Form.useForm();
  const [imageUploaded, setImageUploaded] = useState<boolean>(false);
  const [preview, setPreview] = useState<string | undefined>(undefined);
  const { mutate, isLoading } = useMutation(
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
  const onIllustrationChange = (value: any) => {
    if (value?.fileList.length !== 0) {
      const file = value?.fileList[0];

      setTimeout(() => {
        const imageUrl = file?.thumbUrl;
        setPreview(imageUrl);
        setImageUploaded(true);
      }, 500);

      form.setFieldsValue({ illustration: value });
      setIllustration({ file: value?.file });
    } else {
      form.setFieldsValue({ illustration: null });
      setImageUploaded(false);
      setPreview(undefined);
    }
  };
  const removeIllustration = (value: any) => {
    value?.preventDefault();
    value?.stopPropagation();
    form.setFieldsValue({ illustration: null });
    setIllustration(undefined);
    setPreview(undefined);
    setImageUploaded(false);
  };

  useEffect(() => {
    if (illustration?.url) {
      setImageUploaded(true);
      setPreview(`${process.env.NEXT_PUBLIC_BACKEND_URL}/${illustration?.url}`);
    }
  }, [illustration]);
  const handleCrop = (file: File) => {
    if (isUpdate) {
      const formData = new FormData();
      formData.append('file', file);

      mutate({ fileId: illustrationId, formData });
    }
  };
  return (
    <Form.Item
      label="Illustration:"
      name="illustration"
      rules={[
        {
          required: !isUpdate,
          message: 'Select your illustration!',
        },
      ]}
      className="w-full input h-full"
    >
      <div className="relative flex justify-center items-center flex-col gap-y-[20px] w-full">
        <div className="flex justify-center items-center w-full max-w-[300px] h-[300px] bg-[#c3cad927] rounded-[8px] lms-img-upload imgUpload overflow-hidden">
          {imageUploaded || preview ? (
            isLoading ? (
              <Spin className="w-full max-w-[300px] h-[300px] rounded-[8px]" />
            ) : (
              <div className="flex justify-center items-center h-full w-full rounded-[14px] relative object-cover">
                <Image
                  src={preview}
                  alt="illustration"
                  width="100%"
                  height="100%"
                  className="!-z-10"
                  preview={false}
                />

                <Button
                  type="link"
                  onClick={(e) => removeIllustration(e)}
                  className="flex justify-center items-center absolute !text-text_color hover:!text-[black] rounded-full w-[30px] h-[30px] bg-primary_color hover:!bg-primary_color top-2 right-2"
                  icon={
                    <CloseOutlined className=" !text-white !text-[18px] !font-[700]" />
                  }
                />
              </div>
            )
          ) : (
            <ImgCrop
              rotationSlider
              aspect={aspectRatio}
              minZoom={0}
              onModalOk={(file: any) => handleCrop(file)}
            >
              <Upload
                multiple={false}
                listType="picture-card"
                accept=".png,.jpg,.jpeg,.svg"
                onChange={onIllustrationChange}
                className="flex justify-center items-center w-full h-full rounded-[14px]"
              >
                <div className="!w-full !h-full flex justify-center items-center">
                  <div className="w-[45px] h-[45px] flex justify-center items-center rounded-[14px] cursor-pointer">
                    <Image
                      src="/assets/icons/download.svg"
                      alt="img"
                      preview={false}
                      width="100%"
                      height="100%"
                    />
                  </div>
                </div>
              </Upload>
            </ImgCrop>
          )}
        </div>
      </div>
    </Form.Item>
  );
}

export default LmsImageUploader;
