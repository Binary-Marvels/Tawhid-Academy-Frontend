/* eslint-disable react/require-default-props */
import React from 'react';
import { Button, Image, Upload } from 'antd';
import type { UploadProps } from 'antd';
import { DeleteOutlined, FileOutlined } from '@ant-design/icons';
import { useFileListDocStore, useStore } from '../../../store/store';

const { Dragger } = Upload;

function UploadOtherDoc({
  title,
  name,
  video = false,
  removeFileArrayDelete,
  mutate,
  addDoc,
  AddDocLoading,
}: {
  title: string;
  name?: string;
  video?: boolean;
  mutate: boolean;
  AddDocLoading: boolean;
  addDoc?: (data: any) => void;
  removeFileArrayDelete?: (value: number) => void;
}) {
  const { fileListDoc, setFileListDoc } = useFileListDocStore();

  const editFileListDoc = useStore((state:any) => state.editFileListDoc);
  const setEditFileListDoc = useStore((state:any) => state.setEditFileListDoc);

  const props: UploadProps = {
    name: 'file',
    multiple: true,
    accept: video ? "video/*" : "",
    onChange(info) {
      if (info.file.status !== 'uploading') {
        if (mutate && addDoc) {
          const files = [] as any;
          files.push(info.file.originFileObj);
          const formData = new FormData();
          files?.forEach((file: any) => {
            formData.append(title, file);
          });
          addDoc(formData);
        } else if (info.file.originFileObj) {
          if (mutate && addDoc) {
            setEditFileListDoc([...editFileListDoc, info.file.originFileObj]);
          } else {
            setFileListDoc([...fileListDoc, info.file.originFileObj]);
          }
        }
      }
    },
  };

  const removeFileArray = (id: string) => {
    const updatedFileList = fileListDoc?.filter(
      (item: any) => item?.uid !== id,
    );
    setFileListDoc(updatedFileList);
  };

  return (
    <div className="w-full">
      <div className="flex justify-center items-center flex-col gap-y-[20px] w-full">
        <div className="flex justify-center items-center w-full max-w-[300px] h-[300px] p-[20px]  bg-[#c3cad927] rounded-[20px] ">
          <Dragger
            {...props}
            className="flex justify-center items-center  w-full"
            style={{ width: '100%' }}
            showUploadList={false}
          >
            <div className="ant-upload-drag-icon  w-full">
              <Image
                src="/assets/icons/download.svg"
                alt="img"
                preview={false}
              />
            </div>
          </Dragger>
        </div>
        <div className="flex justify-center items-center w-full max-w-[300px] h-[80px] rounded-[20px]  bg-[#c3cad927] ">
          <div className="flex justify-center items-center w-full max-w-[250px] ">
            <Upload {...props} showUploadList={false}>
              <Button
                disabled={AddDocLoading}
                className="flex justify-center items-center  text-[14px] font-[500] !text-text_color border-hidden  hover:!text-text_color  bg-white py-[18px] rounded-[21px] px-[15px] "
              >
                {name || "Upload Docs"}
              </Button>
            </Upload>
          </div>
        </div>
        <div className="flex justify-between items-center flex-col gap-y-[10px]  w-full">
          {(mutate && addDoc ? editFileListDoc : fileListDoc)?.map(
            (item: any) => (
              <div
                key={item?.url || item?.uid}
                className="flex justify-center items-center w-full gap-x-[10px] px-[10px]  "
              >
                <div className="flex justify-center items-center !text-text_color text-[16px]  ">
                  <FileOutlined />
                </div>
                {item?.url ? (
                  <a
                    href={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${item?.url}`}
                    className="!text-text_color text-[16px] whitespace-nowrap
 overflow-hidden overflow-ellipsis w-full max-w-[300px]"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {item?.url}
                  </a>
                ) : (
                  <div className="flex justify-start items-center w-full max-w-[300px] font-[500] cursor-pointer  whitespace-nowrap overflow-hidden overflow-ellipsis   !text-text_color text-[16px] ">
                    {item?.url ? item?.url : item?.name}
                  </div>
                )}
                <Button
                  className="border-hidden "
                  onClick={
                    mutate
                      ? () => removeFileArrayDelete?.(item?.id)
                      : () => removeFileArray(item?.uid)
                  }
                >
                  <div className="flex justify-end items-center w-full  !text-text_color text-[16px]">
                    <DeleteOutlined />
                  </div>
                </Button>
              </div>
            ),
          )}
        </div>
      </div>
    </div>
  );
}

UploadOtherDoc.defaultProps = {
  addDoc: () => { },
  removeFileArrayDelete: () => { },
};

export default UploadOtherDoc;
