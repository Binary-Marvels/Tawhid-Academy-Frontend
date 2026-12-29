/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/prop-types */
/* eslint-disable no-bitwise */
/* eslint-disable no-plusplus */
import {
 Button, Form, message, Spin, Upload,
} from 'antd';
import React, { useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { useRouter } from 'next/router';
import { DeleteOutlined, FilePdfTwoTone } from '@ant-design/icons';
import TextArea from 'antd/es/input/TextArea';
import LmsFormHeader from '../../Shared/LmsFormHeader/LmsFormHeader';
// import LessonInformation from './LessonInformation';
import AddImage from '../../Shared/AddImage/AddImage';
import { FileInterface } from '../../Shared/FileInterface/File.interface';
import { addLibraryBook } from '../../../services/library';

function AddBook() {
  const [form] = Form.useForm();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [fileList, setFileList] = useState<FileInterface[]>([]);
  const [pdfFileList, setPdfFileList] = useState<any[]>([]);
  const [totalPages, setTotalPages] = useState<number>(0);
  const { mutate, isLoading } = useMutation((data: any) => addLibraryBook(data), {
    onSuccess: (res) => {
      message.success(res?.message);
      queryClient.invalidateQueries({ queryKey: ['get-all-books'] });
      router.back();
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message);
    },
  });

  const getPdfPageCount = (file: File): Promise<number> => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = (e) => {
    const text = e.target?.result as string;
    const matches = text.match(/\/Type\s*\/Page[^s]/g);
    resolve(matches ? matches.length : 0);
  };
  reader.onerror = reject;
  reader.readAsBinaryString(file);
});

const handlePdfChange = async (info: any) => {
  setPdfFileList(info.fileList);

  const file = info.fileList[0]?.originFileObj as File;
  if (file) {
    const pages = await getPdfPageCount(file);
    setTotalPages(pages);
  }
};

  const onFinish = (values: any) => {
    if (fileList.length === 0) {
      return message.error('Please upload illustration');
    }

      if (pdfFileList.length === 0) {
        return message.error('Please upload a PDF file for slides');
      }

    const formData = new FormData();
    formData.append('title', values?.title);
    // calculate total pages from pdf file
    formData.append('totalPages', String(totalPages));
    formData.append('image', fileList[0].originFileObj as unknown as File);
    formData.append('file', pdfFileList[0].originFileObj as unknown as File);
    formData.append('description', values?.description);
    mutate(formData);
    return null;
  };

  return (
    <Spin spinning={isLoading}>
      <Form
        layout="vertical"
        onFinish={onFinish}
        disabled={isLoading}
        autoComplete="new-password"
        form={form}
        name="validateOnly"
        className="w-full h-full"
      >
        <Spin spinning={isLoading}>
          <div className="w-full h-full relative overflow-y-hidden">
            <LmsFormHeader title="Book Information" />
            <div className="w-full h-[calc(100vh-220px)] overflow-y-auto bg-white border rounded-br-[20px] rounded-bl-[20px]">
              <AddImage
                uploadButtonMutate={false}
                fileList={fileList}
                setFileList={setFileList}
                aspect={4}
              />

              <div className="px-[58px] py-[20px] mobile:px-[20px]">
                <div className="py-[20px]">
                  <Form.Item
                    name="title"
                    className="w-full input h-full"
                    rules={[
                      {
                        required: true,
                        message: 'Select title!',
                      },
                    ]}
                  >
                    <TextArea
                      autoSize={{ minRows: 1 }}
                      className="pl-[15px] text-[32px] !font-[600] text-black !border-none !outline-none !ring-0 focus:!border-none focus:!outline-none focus:!ring-0 shadow-none focus:shadow-none resize-none"
                      placeholder="Enter Title"
                    />
                  </Form.Item>
                </div>

                <div className="px-3 mb-5 w-full max-w-[400px] grid grid-cols-[210px_1fr] items-center gap-4">
                  <div className="flex items-center min-w-[210px]">
                    <FilePdfTwoTone twoToneColor="#ff4d4f" style={{ fontSize: 18 }} />
                    <div className="text-[12px] font-medium pl-1">PDF File</div>
                  </div>

                  <Upload
                    name="file"
                    accept=".pdf,application/pdf"
                    maxCount={1}
                    beforeUpload={() => false}
                    showUploadList={false}
                    onChange={handlePdfChange}
                    fileList={pdfFileList}
                  >
                    {pdfFileList?.length > 0 ? (
                      <div className="flex items-center justify-between">
                        <p className="cursor-pointer flex items-center text-[14px] font-medium">
                          <span className="inline-block max-w-[200px] truncate">
                            {pdfFileList[0]?.name}
                          </span>
                        </p>
                        <Button
                          icon={<DeleteOutlined />}
                          type="text"
                          onClick={(e) => {
                            e.stopPropagation();
                            setPdfFileList([]);
                          }}
                        />
                      </div>
                      ) : (
                        <p className="cursor-pointer text-[14px] font-medium">Click to upload PDF</p>
                      )}
                  </Upload>
                </div>

                <div className="px-[12px] mt-8 mb-5">
                  <Form.Item
                    name="description"
                    rules={[{ required: true, message: 'Enter description!' }]}
                  >
                    <TextArea
                      autoSize={{ minRows: 6 }}
                      placeholder="Enter Description"
                    />
                  </Form.Item>
                </div>

                <div className="flex justify-end w-full px-[12px] mb-5">
                  <Button
                    htmlType="submit"
                    className="flex justify-center items-center  text-[18px] font-[500] !text-white !bg-primary_color hover:!bg-primary_color py-[20px] rounded-[21px] px-[20px] "
                  >
                    Save
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Spin>
      </Form>
    </Spin>
  );
}

export default AddBook;
