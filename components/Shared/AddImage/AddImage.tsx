/* eslint-disable react/require-default-props */
import { FileImageOutlined } from '@ant-design/icons';
import {
 Button, Spin, Upload, message,
} from 'antd';
import ImgCrop from 'antd-img-crop';
import { UploadProps } from 'antd/lib';
import React from 'react';

function AddImage({
  fileList,
  setFileList,
  uploadButtonMutate,
  uploadImg,
  aspect,
  isLoading,
}: {
  fileList: any[];
  uploadButtonMutate: boolean;
  uploadImg?: (value: any) => Promise<string> | void;
  setFileList: (value: any) => void;
  aspect: number;
  isLoading?: boolean;
}) {
  const onChange: UploadProps['onChange'] = async ({
    fileList: newFileList,
  }: any) => {
    if (newFileList?.length > 1) {
      newFileList?.splice(1);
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

    const updatedList = newFileList?.map((file: any) => {
      if (!file.url && !file?.thumbUrl && file?.originFileObj) {
        return {
          ...file,
          thumbUrl: URL.createObjectURL(file.originFileObj),
        };
      }
      return file;
    });

    setFileList(updatedList);
  };

  const customRequest = async ({ file, onSuccess }: any) => {
    if (uploadButtonMutate && uploadImg) {
      const formData = new FormData();
      formData.append('file', file);

      try {
        const imageUrl = await uploadImg(formData); // This should return a real image URL

        setFileList([
          {
            uid: file.uid,
            name: file.name,
            status: 'done',
            url: imageUrl,
          },
        ]);
        onSuccess?.();
      } catch (error) {
        message.error('Upload failed');
      }
    }
  };

  return (
    <div className="flex justify-center items-center flex-col gap-y-[20px] w-full imgUpload">
      <div className="flex justify-center items-center w-full h-[326px] !rounded-none imgUpload">
        {isLoading && (
          <div className="absolute inset-0 flex justify-center items-center bg-white bg-opacity-80 z-10">
            <Spin />
          </div>
        )}
        <ImgCrop rotationSlider aspect={aspect} minZoom={0}>
          <Upload
            customRequest={uploadButtonMutate ? customRequest : undefined}
            multiple={false}
            listType="picture-card"
            fileList={fileList}
            onChange={onChange}
            className="flex justify-center items-center w-full h-full uploadPhoto"
          >
            {fileList?.length < 1 && (
              <Button icon={<FileImageOutlined />}>Add Image</Button>
            )}
          </Upload>
        </ImgCrop>
      </div>
    </div>
  );
}

export default AddImage;
