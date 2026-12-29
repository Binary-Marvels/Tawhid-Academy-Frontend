import {
 Button, Form, Image, Input, message, Select, Spin,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/router';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import dynamic from 'next/dynamic';
import { FileInterface } from '../Shared/FileInterface/File.interface';
import { getSubjectById, updateSubject } from '../../services/subjects';
import LmsFormHeader from '../Shared/LmsFormHeader/LmsFormHeader';
import { newImageAdd, updateCourseIllustration } from '../../services/courses';
import ChangeImage from '../Shared/ChangeImage/ChangeImage';
// Dynamically import ReactQuill (SSR disabled)
const ReactQuill = dynamic(() => import('react-quill'), {
  ssr: false,
});

const { TextArea } = Input;

type SubjectType = {
  fileId: string | null;
  url: string | null;
};

function EditSubject() {
  const [form] = Form.useForm();
  const router = useRouter();
  const { id }: any = router.query;
  const [fileList, setFileList] = useState<FileInterface[]>([]);
  const [subject, setSubject] = useState<SubjectType | null>(null);
  const [description, setDescription] = useState('');

  const queryClient = useQueryClient();

  const { data, isLoading, refetch } = useQuery(
    ['get-subject-by-id', id],
    () => getSubjectById({ id: Number(id) }),
    {
      onSuccess: (res: any) => {
        setSubject({
          fileId: res?.subject?.Illustration?.id,
          url: res?.subject?.Illustration?.url,
        });
      },
      onError: (err: any) => {
        message.error({
          content: err?.response?.data?.message,
          style: {
            width: 600,
            margin: 'auto',
            textAlign: 'center',
            marginTop: '55px',
          },
        });
      },
      enabled: !!id,
      refetchOnWindowFocus: false,
    },
  );

  const { mutate, isLoading: isLoadingMutation } = useMutation(updateSubject, {
    onSuccess: ({ message: responseMessage }: { message: string }) => {
      message.success({
        content: responseMessage,
        style: {
          marginTop: '55px',
        },
      });
      queryClient.invalidateQueries({ queryKey: ['getSubjects'] });
      router.push(`/subjects/subject?id=${id}`);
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

  const { mutate: uploadPhoto } = useMutation(
    (formData: any) => (subject?.fileId
        ? updateCourseIllustration(subject?.fileId, formData)
        : newImageAdd({ subjectId: data?.subject?.id, formData })),
    {
      onSuccess: (res: any) => {
        message.success(res?.message);
        refetch();
        setFileList([]);
      },
      onError: (error: any) => {
        message.error(error?.response?.data.message);
      },
    },
  );

  const onFinish = (values: any) => {
    // const userImage: any = fileList[0] && fileList[0]?.originFileObj;
    const formData = new FormData();
    // formData.append('file', userImage);
    formData.append('title', values?.title);
    formData.append('subjectType', values?.subjectType);
    formData.append('description', values?.description);
    mutate({
      title: values?.title,
      description: values?.description,
      type: values?.subjectType,
      subjectId: id,
    });
  };

  useEffect(() => {
    if (data?.subject?.descriptions) {
      setDescription(data.subject.descriptions);
      form?.setFieldsValue({ description: data.subject.descriptions });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  return (
    <Form
      layout="vertical"
      onFinish={onFinish}
      autoComplete="new-password"
      form={form}
      disabled={isLoading || isLoadingMutation}
      name="validateOnly"
      className="w-full"
    >
      <Spin spinning={isLoadingMutation}>
        <div className="w-full relative overflow-y-hidden">
          <LmsFormHeader title="Subject Information" />
          <div className="w-full h-[calc(100vh-230px)] overflow-y-auto bg-white border rounded-br-[20px] rounded-bl-[20px]">
            <div>
              <div className="flex justify-center items-center w-full h-[300px] relative overflow-hidden">
                <Image
                  src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${subject?.url}`}
                  alt="img"
                  preview={false}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                  }}
                />

                <div className="flex justify-center items-center absolute bottom-3 right-3">
                  <ChangeImage
                    fileList={fileList}
                    uploadButtonMutate
                    uploadImg={uploadPhoto}
                    setFileList={setFileList}
                    aspect={4 / 1}
                    imageUrlFromBackend={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${subject?.url}`}
                  />
                </div>
              </div>
            </div>

            <div className="px-[58px] py-[20px] mobile:px-[20px]">
              <div className="py-[20px]">
                {data?.subject?.title && (
                  <Form.Item
                    name="title"
                    className="w-full input h-full"
                    initialValue={data?.subject?.title}
                  >
                    <TextArea
                      defaultValue={data?.subject?.title}
                      autoSize={{ minRows: 1 }}
                      className="pl-[15px] text-[32px] !font-[600] text-black
          !border-none !outline-none !ring-0
          focus:!border-none focus:!outline-none focus:!ring-0
          shadow-none focus:shadow-none resize-none"
                    />
                  </Form.Item>
                )}
              </div>

              <div className="px-3 pb-3 w-full max-w-[400px] flex justify-between items-center gap-4">
                {/* Icon + Label */}
                <div className="flex items-center w-[210px] tablet:w-[120px]">
                  <Image
                    alt=""
                    src="/assets/icons/subject_type.svg"
                    loading="lazy"
                    width={30}
                    height={30}
                    preview={false}
                  />
                  <div className="text-[12px] font-medium">Subject Type</div>
                </div>

                {/* Select Input */}
                {data?.subject?.type && (
                  <Form.Item
                    name="subjectType"
                    initialValue={data?.subject?.type}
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
                      className="bg-[#DEEB45] text-black rounded-full !border-[#DEEB45] typeSelect !w-[150px]"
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
                )}
              </div>

              <div className="px-[12px] mt-8 mb-5">
                <Form.Item
                  name="description"
                  rules={[{ required: true, message: 'Enter description!' }]}
                >
                  <ReactQuill
                    theme="snow"
                    value={description}
                    onChange={(val) => {
                      setDescription(val);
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
  );
}

export default EditSubject;
