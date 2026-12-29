import React from 'react';
import { Button, Upload } from 'antd';
import type { UploadProps } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { useFileListDocStore, useStore } from '../../store/store';

function SingleDocument({
  title,
  mutate,
  addDoc,
  AddDocLoading,
}: {
  title: string;
  mutate: boolean;
  AddDocLoading: boolean;
  addDoc?: (data: any) => void;
}) {
  const { fileListDoc, setFileListDoc } = useFileListDocStore();

  const editFileListDoc = useStore((state: any) => state.editFileListDoc);
  const setEditFileListDoc = useStore((state: any) => state.setEditFileListDoc);

  const props: UploadProps = {
    name: 'file',
    multiple: true,
    accept: '',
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

  return (
    <Upload {...props} showUploadList={false}>
      <Button
        disabled={AddDocLoading}
        className="flex justify-center items-center  text-[14px] font-[500] !text-text_color border-hidden  hover:!text-text_color  bg-[#C7C7CC] py-[10px] rounded-[21px] px-[15px] hover:!bg-[#C7C7CC] "
      >
        Add
        <PlusOutlined />
      </Button>
    </Upload>
  );
}

SingleDocument.defaultProps = {
  addDoc: () => {},
};

export default SingleDocument;
