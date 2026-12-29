import {
 Button, Form, Image, Input, message, Select, Spin,
} from 'antd';
import React, { useState } from 'react';
import { useMutation, useQueryClient } from 'react-query';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import { FileInterface } from '../Shared/FileInterface/File.interface';
import { addSubject } from '../../services/subjects';
import LmsFormHeader from '../Shared/LmsFormHeader/LmsFormHeader';
import AddImage from '../Shared/AddImage/AddImage';
// Dynamically import ReactQuill (SSR disabled)
const ReactQuill = dynamic(() => import('react-quill'), {
  ssr: false,
});

const { TextArea } = Input;

function CreateSubject() {
  const [fileList, setFileList] = useState<FileInterface[]>([]);
  const [form] = Form.useForm();
  const router = useRouter();
  const queryClient = useQueryClient();

  const { mutate, isLoading } = useMutation(addSubject, {
    onSuccess: (res) => {
      message.success(res?.message);
      queryClient.invalidateQueries({ queryKey: ['getSubjects'] });
      router.push(`/subjects/subject?id=${res?.subject?.id}&&name=${res?.subject?.title}`);
      form.resetFields();
    },
    onError: (err: { response: { data: { message: string } } }) => {
      const errorMessage = err?.response?.data?.message || 'An error occurred';
      message.error({
        content: errorMessage,
        style: {
          width: 600,
          margin: 'auto',
          textAlign: 'center',
          marginTop: '55px',
        },
      });
    },
  });

  const onFinish = (values: any) => {
    const userImage: any = fileList[0] && fileList[0]?.originFileObj;
    const formData = new FormData();
    formData.append('illustration', userImage);
    formData.append('title', values?.title);
    formData.append('type', values?.subjectType);
    formData.append('description', values?.description);
    mutate(formData);
  };

  return (
    <div className="h-full overflow-y-hidden px-4 pt-4">
      <Form
        layout="vertical"
        onFinish={onFinish}
        autoComplete="new-password"
        form={form}
        disabled={isLoading}
        name="validateOnly"
        className="w-full"
      >
        <Spin spinning={isLoading}>
          <div className="w-full  relative overflow-y-hidden">
            <LmsFormHeader title="Subject Information" />

            <div className="w-full h-[calc(100vh-230px)] overflow-y-auto bg-white border rounded-br-[20px] rounded-bl-[20px]">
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
                      className="pl-[15px] text-[32px] !font-[600] text-black
          !border-none !outline-none !ring-0
          focus:!border-none focus:!outline-none focus:!ring-0
          shadow-none focus:shadow-none resize-none"
                      placeholder="Enter Title"
                    />
                  </Form.Item>
                </div>

                <div className="px-3 pb-3 w-full max-w-[400px] flex justify-between items-center gap-4">
                  {/* Icon + Label */}
                  <div className="flex items-center w-[210px] tablet:w-[120px]">
                    <Image
                      alt="subject type"
                      src="/assets/icons/subject_type.svg"
                      width={30}
                      height={30}
                      preview={false}
                    />
                    <div className="text-[12px] font-medium">Subject Type</div>
                  </div>

                  {/* Select Input */}
                  <Form.Item
                    name="subjectType"
                    rules={[
                      {
                        required: true,
                        message: 'Select subject type!',
                      },
                    ]}
                    className="m-0"
                  >
                    <Select
                      placeholder="Subject Type"
                      className="bg-[#DEEB45] text-black rounded-full !border-[#DEEB45] typeSelect !w-[140px]"
                      options={[
                        {
                          value: 'FLOWISE',
                          label: 'Flowise',
                        },
                        {
                          value: 'MANUAL',
                          label: 'Manual',
                        },
                      ]}
                    />
                  </Form.Item>
                </div>

                <div className="px-[12px] mt-8 mb-5">
                  <Form.Item
                    name="description"
                    rules={[{ required: true, message: 'Enter description!' }]}
                  >
                    <ReactQuill
                      theme="snow"
                      onChange={(val) => {
                        form?.setFieldsValue({ description: val }); // Sync with Ant Form
                      }}
                      className="custom-quill-editor bg-white rounded-[18px]"
                      placeholder="Write Your Text Here........."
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
    </div>
  );
}

export default CreateSubject;
