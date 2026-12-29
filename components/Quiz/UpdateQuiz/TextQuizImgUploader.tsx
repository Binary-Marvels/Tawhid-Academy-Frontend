/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable no-restricted-globals */
import {
 Form, Image, Input, Upload,
} from "antd";
import ImgCrop from "antd-img-crop";
import React, { useState } from 'react';

export default function TextQuizImgUploader({ form, name, fieldName }:any) {
  const [uploadedImageUrl, setUploadedImageUrl] = useState<string | null>(null);

  const handleCrop = (file: File) => {
    if (!file || !(file instanceof Blob)) {
      return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (e: any) => {
      setUploadedImageUrl(e.target?.result);
      // form.setFieldsValue({ quizImage: file }); // Update form value
      const currentValues = form.getFieldsValue();
      form.setFieldsValue({
        questions: currentValues?.questions?.map((q: any, i:
          number) => (i === name ? { ...q, [fieldName]: file } : q)),

      });
    };
  };
  return (
    <>
      {uploadedImageUrl ? (
        <div className="flex justify-center items-center border-[1px] border-solid border-gray-400 rounded-[10px] w-[27%] h-[120px] relative overflow-hidden">
          <div className="rounded-full absolute top-1 right-1 z-10 flex gap-2">
            <div className="w-[40px] overflow-hidden translate-x-[5px] translate-y-[4px] h-[35px] flex justify-center items-center rounded-[5px] cursor-pointer quizHiddenUpload">
              <ImgCrop
                rotationSlider
                aspect={1}
                minZoom={0}
                onModalOk={(file: any) => handleCrop(file)}
              >
                <Upload
                  name="QuizImg"
                  listType="picture-card"
                  fileList={[]}
                  showUploadList={false}
                  beforeUpload={(file:any) => {
                  handleCrop(file);
                  return false;
                }}
                  multiple={false}
                  maxCount={1}
                  className="cursor-pointer"
                >
                  <div className="!w-full !h-full flex justify-center items-center">
                    <div className="bg-[#F6F6F6] w-[30px] h-[27px] flex justify-center items-center rounded-[5px] cursor-pointer">
                      <Image
                        src="/assets/icons/upload.svg"
                        alt="Uploaded"
                        preview={false}
                      />
                    </div>
                  </div>
                </Upload>
              </ImgCrop>
            </div>
            <div
              className="bg-[#F6F6F6] w-[30px] h-[27px] translate-y-[5px] flex justify-center items-center rounded-[5px] cursor-pointer"
              onClick={() => {
              setUploadedImageUrl(null);
                form.setFieldsValue({ fieldName: null }); // Clear form value
              const currentValues = form.getFieldsValue();
              form.setFieldsValue({
                questions: currentValues.questions.map((q: any, i:
                  number) => (i === name ? { ...q, [fieldName]: null } : q)),

              });
            }}
            >
              <Image
                src="/assets/icons/removeImg.svg"
                alt="Uploaded"
                preview={false}
              />
            </div>
          </div>
          <Image
            src={uploadedImageUrl}
            alt="Uploaded"
            preview={false}
            className="w-full h-full object-cover cursor-pointer"
          />
        </div>
    ) : (
      <ImgCrop
        rotationSlider
        aspect={1}
        minZoom={0}
        onModalOk={(file: any) => handleCrop(file)}
      >
        <Upload
          name="QuizImg"
          listType="picture-card"
          multiple={false}
          maxCount={1}
          className="flex justify-center items-center w-[27%] h-[120px] cursor-pointer quiz-upload"
        >
          <div className="!w-full !h-full flex justify-center items-center">
            <div className="bg-[#F6F6F6] w-[30px] h-[27px] flex justify-center items-center rounded-[5px] cursor-pointer">
              <Image
                src="/assets/icons/upload.svg"
                alt="Uploaded"
                preview={false}
              />
            </div>
          </div>
        </Upload>
      </ImgCrop>
    )}
      {/* Hidden input to store uploaded image URL */}
      <Form.Item name={[name, fieldName]} initialValue={uploadedImageUrl} hidden>
        <Input type="hidden" />
      </Form.Item>
    </>
  );
}
