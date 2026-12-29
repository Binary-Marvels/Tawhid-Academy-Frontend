/* eslint-disable react/require-default-props */
/* eslint-disable consistent-return */
import { Image, Upload, message } from 'antd';
import ImgCrop from 'antd-img-crop';
import { UploadProps } from 'antd/lib';
import React from 'react';

function UploadPhoto({
  fileList,
  setFileList,
  uploadButtonMutate,
  uploadImg,
aspect,

}: {
  fileList: any[];
  uploadButtonMutate: boolean;
  uploadImg?: (value: any) => void;
  setFileList: (value: any) => void;
aspect: number;
}) {
  const onChange: UploadProps['onChange'] = async ({
    fileList: newFileList,
  }: any) => {
    if (newFileList.length > 1) {
      newFileList.splice(1);
      message.error({
        content: 'Only 1 Image Is Allowed!',
        style: {
          width: 600,
          margin: 'auto',
          textAlign: 'center',
          marginTop: '55px',
        },
      });
    }
    setFileList(newFileList);
  };

  const customRequest = async ({ file }: any) => {
    if (uploadButtonMutate) {
      const formData = new FormData();
      formData.append('file', file);

      if (uploadImg) {
        uploadImg(formData);
      }
    }
  };

  return (
    <div className="flex justify-center items-center flex-col gap-y-[20px] w-full imgUpload">
      <div className="flex justify-center items-center w-full max-w-[300px] h-[300px]  bg-[#c3cad927] rounded-[20px] py-[20px] px-[8px] imgUpload ">
        <ImgCrop rotationSlider aspect={aspect} minZoom={0}>
          {uploadButtonMutate ? (
            <Upload
              customRequest={customRequest}
              multiple={false}
              listType="picture-card"
              fileList={fileList}
              onChange={onChange}
              className="flex justify-center items-center w-full h-full rounded-[10px]"
            >
              {fileList?.length < 1 && (
                <div className="flex justify-center items-cente w-[40px] ">
                  <Image
                    src="/assets/icons/download.svg"
                    alt="img"
                    preview={false}
                    width="100%"
                    height="100%"
                  />
                </div>
              )}
            </Upload>
          ) : (
            <Upload
              multiple={false}
              listType="picture-card"
              fileList={fileList}
              onChange={onChange}
              className="flex justify-center items-center w-full h-full rounded-[10px] "
            >
              {fileList?.length < 1 && (
                <div className="flex justify-center items-cente w-[40px]  ">
                  <Image
                    src="/assets/icons/download.svg"
                    alt="img"
                    preview={false}
                    width="100%"
                    height="100%"
                  />
                </div>
              )}
            </Upload>
          )}
        </ImgCrop>
      </div>
    </div>
  );
}

export default UploadPhoto;
