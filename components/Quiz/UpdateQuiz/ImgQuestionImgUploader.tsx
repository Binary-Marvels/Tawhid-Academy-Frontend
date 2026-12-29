/* eslint-disable react/jsx-no-useless-fragment */
/* eslint-disable max-len */
/* eslint-disable jsx-a11y/click-events-have-key-events */
/* eslint-disable jsx-a11y/no-static-element-interactions */
// import { Image, Upload } from "antd";
// import ImgCrop from "antd-img-crop";
// import React, { useState } from "react";

import { Image, Upload } from "antd";
import ImgCrop from "antd-img-crop";
import React from "react";

export default function ImgQuestionImgUploader({
  index, uploadedImageUrl, onImageUpload, onImageRemove,
}: any) {
  const handleCrop = (file: File) => {
    if (!file) return;

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (e: any) => {
      // const uploadedImageUrl = e.target?.result;
      onImageUpload(file, e.target?.result); // Pass the file object and uploadedImageUrl to the parent
    };
  };

  return (
    <>
      {uploadedImageUrl ? (
        <div className="flex justify-center items-center border-[1px] border-solid border-gray-400 rounded-[10px] w-full h-[120px] relative overflow-hidden">
          <div className="rounded-full absolute top-1 right-1 z-10 flex gap-2">
            <div className="w-[40px] overflow-hidden translate-x-[5px] translate-y-[1px] h-[35px] flex justify-center items-center rounded-[5px] cursor-pointer quizHiddenUpload">
              <ImgCrop rotationSlider aspect={1} minZoom={0} onModalOk={(file: any) => handleCrop(file)}>
                <Upload
                  name="QuizImg"
                  listType="picture-card"
                  fileList={[]}
                  showUploadList={false}
                  beforeUpload={(file: any) => {
                    handleCrop(file);
                    return false;
                  }}
                  multiple={false}
                  maxCount={1}
                  className="cursor-pointer"
                >
                  <div className="!w-full !h-full flex justify-center items-center">
                    <div className="bg-[#F6F6F6] w-[30px] h-[27px] flex justify-center items-center rounded-[5px] cursor-pointer">
                      <Image src="/assets/icons/upload.svg" alt="Upload" preview={false} />
                    </div>
                  </div>
                </Upload>
              </ImgCrop>
            </div>
            <div
              className="bg-[#F6F6F6] w-[30px] h-[27px] translate-y-[5px] flex justify-center items-center rounded-[5px] cursor-pointer"
              onClick={() => {
                onImageRemove(index);
              }}
            >
              <Image src="/assets/icons/removeImg.svg" alt="Remove" preview={false} />
            </div>
          </div>
          <Image src={uploadedImageUrl} alt="Uploaded" preview={false} className="w-full h-full object-cover cursor-pointer" />
        </div>
      ) : (
        <ImgCrop rotationSlider aspect={1} minZoom={0} onModalOk={(file: any) => handleCrop(file)}>
          <Upload
            name="QuizImg"
            listType="picture-card"
            fileList={[]}
            showUploadList={false}
            beforeUpload={(file: any) => {
              handleCrop(file);
              return false;
            }}
            multiple={false}
            maxCount={1}
            className="flex justify-center items-center w-full h-[120px] cursor-pointer quiz-upload"
          >
            <div className="!w-full !h-full flex justify-center items-center">
              <div className="bg-[#F6F6F6] w-[30px] h-[27px] flex justify-center items-center rounded-[5px] cursor-pointer">
                <Image src="/assets/icons/upload.svg" alt="Upload" preview={false} />
              </div>
            </div>
          </Upload>
        </ImgCrop>
      )}
    </>
  );
}
