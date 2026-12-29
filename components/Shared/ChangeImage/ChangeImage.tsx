import {
 Button, Image as AntImage, Upload, message, Modal, Slider,
} from 'antd';
import type { UploadProps } from 'antd/lib';
import React, { useState, useCallback } from 'react';
import Cropper from 'react-easy-crop';
import ImgCrop from 'antd-img-crop';
import getCroppedImg from '../../../utils/cropImage';

function ChangeImage({
  fileList,
  setFileList,
  uploadButtonMutate,
  uploadImg,
  aspect,
  imageUrlFromBackend,
}: {
  fileList: any[];
  setFileList: (value: any) => void;
  uploadButtonMutate: boolean;
  uploadImg?: (value: any) => void;
  aspect: number;
  imageUrlFromBackend?: string;
}) {
  const [isCropModalOpen, setIsCropModalOpen] = useState(false);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);

  const onCropComplete = useCallback((_: any, croppedPixels: any) => {
    setCroppedAreaPixels(croppedPixels);
  }, []);

  const onChange: UploadProps['onChange'] = ({ fileList: newFileList }) => {
    if (newFileList.length > 1) {
      newFileList.splice(1);
      message.error('Only 1 Image Is Allowed!');
    }
    // If uploadButtonMutate is false, mark file as done immediately
    if (!uploadButtonMutate) {
      const updatedList = newFileList.map((file) => ({
        ...file,
        status: 'done',
      }));
      setFileList(updatedList);
    } else {
      setFileList(newFileList);
    }
  };

  const customRequest = async ({ file, onSuccess, onError }: any) => {
    try {
      if (uploadButtonMutate && uploadImg) {
        const formData = new FormData();
        formData.append('file', file);
        uploadImg(formData);
      }
      // Mark upload as successful when uploadButtonMutate is false
      if (onSuccess) {
        onSuccess({ url: '' });
      }
    } catch (err) {
      if (onError) {
        onError(err);
      }
    }
  };

  const handleRepositionClick = async () => {
    if (!imageUrlFromBackend) return;
    try {
      const proxyUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/proxy-image?url=${encodeURIComponent(
        imageUrlFromBackend,
      )}`;
      const response = await fetch(proxyUrl);
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      setImageSrc(objectUrl);
      setIsCropModalOpen(true);
    } catch (err) {
      message.error('Failed to load image for cropping.');
    }
  };

  const uploadCroppedImage = async () => {
    if (!croppedAreaPixels || !imageSrc || !uploadImg) return;

    const croppedBlob = await getCroppedImg(imageSrc, croppedAreaPixels);
    const file = new File([croppedBlob], 'cropped-image.jpg', {
      type: 'image/jpeg',
    });

    const formData = new FormData();
    formData.append('file', file);
    uploadImg(formData);

    setIsCropModalOpen(false);
    setZoom(1);
    setCrop({ x: 0, y: 0 });
  };

  return (
    <div className="flex justify-center items-center flex-col gap-y-[12px] w-full imgUpload">
      <div className="flex gap-x-4 justify-center items-center w-full rounded-[20px] px-[8px] imgUpload">
        <div>
          <ImgCrop rotationSlider aspect={aspect} minZoom={0}>
            <Upload
              customRequest={uploadButtonMutate ? customRequest : undefined}
              multiple={false}
              listType="picture-card"
              fileList={fileList}
              onChange={onChange}
              className="flex justify-center items-center w-full h-full rounded-[10px]"
            >
              {fileList?.length < 1 && (
                <Button
                  className="!w-[144px] !h-[32px] !rounded-[5px] !text-[14px] !font-normal"
                  icon={(
                    <AntImage
                      alt="change_image"
                      preview={false}
                      src="/assets/icons/change_image.svg"
                      height={28}
                      width={30}
                      className="mt-[1px] ml-[5px]"
                    />
                  )}
                >
                  Change Image
                </Button>
              )}
            </Upload>
          </ImgCrop>
        </div>
        <div>
          {imageUrlFromBackend && (
            <Button
              className="!w-[121px] !h-[32px] !rounded-[5px] !text-[14px] !font-normal"
              icon={(
                <AntImage
                  alt="change_image"
                  preview={false}
                  src="/assets/icons/reposition.svg"
                  height={30}
                  width={30}
                  className="mt-[1px] ml-[5px]"
                />
              )}
              onClick={handleRepositionClick}
            >
              Reposition
            </Button>
          )}
        </div>
      </div>

      <Modal
        open={isCropModalOpen}
        onCancel={() => setIsCropModalOpen(false)}
        onOk={uploadCroppedImage}
        width={600}
        okText="Save"
        cancelText="Cancel"
        centered
      >
        {imageSrc && (
          <div className="relative w-full h-[400px] bg-black">
            <Cropper
              image={imageSrc}
              crop={crop}
              zoom={zoom}
              aspect={aspect}
              onCropChange={setCrop}
              onZoomChange={setZoom}
              onCropComplete={onCropComplete}
            />
          </div>
        )}
        <Slider min={1} max={3} step={0.1} value={zoom} onChange={setZoom} className="mt-4" />
      </Modal>
    </div>
  );
}

ChangeImage.defaultProps = {
  uploadImg: false,
  imageUrlFromBackend: '',
};

export default ChangeImage;
