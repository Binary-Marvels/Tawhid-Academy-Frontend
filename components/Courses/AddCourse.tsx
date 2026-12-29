/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable import/no-named-as-default */
import {
 Button, Form, Image, Input, message, Rate, Row, Select, Spin,
} from 'antd';
import React, { useState } from 'react';
import { useMutation } from 'react-query';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import { addcourse } from '../../services/courses';
import LmsFormHeader from '../Shared/LmsFormHeader/LmsFormHeader';
import SelectCourseDropdown from './SelectCourseDropdown';
import AddImage from '../Shared/AddImage/AddImage';
import { FileInterface } from '../Shared/FileInterface/File.interface';
import SelectSubjectDropdown from './SelectSubjectDropdown';
import AddDocument from '../Shared/AddDocument/AddDocument';
// Dynamically import ReactQuill (SSR disabled)
const ReactQuill = dynamic(() => import('react-quill'), {
  ssr: false,
});

const { TextArea } = Input;

function AddCourse() {
  const [form] = Form.useForm();
  const router = useRouter();
  const [uploadedFiles, setUploadedFiles] = useState<any>();
  const [courseType, setCourseType] = useState<string | null>();
  const [fileList, setFileList] = useState<FileInterface[]>([]);
  const [isFlowise, setIsFlowise] = useState<boolean>(false);

  const { mutate, isLoading } = useMutation(addcourse, {
    onSuccess: (res) => {
      message.success(res?.message);
      router.push(`/courses/course?id=${res?.course?.id}&&name=${res?.course?.title}`);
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
    const formData = new FormData();
    if (uploadedFiles && uploadedFiles?.length) {
      uploadedFiles.forEach((file: File) => {
        formData.append('document', file);
      });
      values.uploadedFiles = uploadedFiles;
    }

    const courseImage: any = fileList[0] && fileList[0]?.originFileObj;

    if (courseImage) {
      formData.append('illustration', courseImage);
      values.illustration = courseImage;
    }
    if (values?.level) {
      formData.append('level', values?.level);
    }
    const subjectId = typeof values?.subjectId === 'object' ? values?.subjectId?.value : values?.subjectId;
    formData.append('title', values?.title);
    formData.append('subjectId', subjectId);
    formData.append('recAge', `${values?.minAge} - ${values?.maxAge}`);
    formData.append('difficulty', values?.difficulty);
    formData.append('durationType', courseType ?? '');
    if (courseType === 'FINITE') {
      formData.append('duration', values?.duration);
      formData.append('costPerMonth', values?.costPerMonth);
    }
    formData.append('preReqCourseId', values?.preReqCourseId);
    // formData.append('diffRating', values?.diffRating);
    formData.append('description', values?.description);

    mutate(formData);
  };

  return (
    <Form
      layout="vertical"
      onFinish={onFinish}
      autoComplete="new-password"
      form={form}
      disabled={isLoading}
      name="validateOnly"
      className="w-full h-full"
    >
      <Spin spinning={isLoading}>
        <div className="w-full h-full relative overflow-y-hidden">
          <LmsFormHeader title="Course Information" />

          <div className="w-full h-[calc(100vh-220px)] overflow-y-auto bg-white border rounded-br-[20px] rounded-bl-[20px] ">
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

              <SelectSubjectDropdown form={form} setIsFlowise={setIsFlowise} />

              <div className="px-3 pb-3 w-full max-w-[400px] flex justify-between items-center gap-4">
                {/* Icon + Label */}
                <div className="flex items-center w-[450px] tablet:w-[260px]">
                  <Image
                    alt=""
                    src="/assets/icons/subject_type.svg"
                    loading="lazy"
                    width={30}
                    height={30}
                    preview={false}
                  />
                  <div className="text-[12px] font-medium">Course Type</div>
                </div>

                {/* Select Dropdown */}
                <Form.Item
                  name="subjectType"
                  rules={[
                    {
                      required: true,
                      message: 'Select course type!',
                    },
                  ]}
                  className="m-0 w-full"
                >
                  <Select
                    showSearch
                    placeholder="Exp. Finite"
                    optionFilterProp="label"
                    onChange={(e) => setCourseType(e)}
                    className="bg-[#FFCC00] text-black !min-w-[150px] rounded-full !border-[#FFCC00] typeSelectCourse"
                    options={[
                      {
                        value: 'FINITE',
                        label: 'Finite',
                      },
                      {
                        value: 'INFINITE',
                        label: 'Infinite',
                      },
                    ]}
                  />
                </Form.Item>
              </div>

              {/* <div className="px-3 pb-3 w-full
              max-w-[400px] grid grid-cols-[210px_1fr] items-center gap-4">

                <div className="flex items-center min-w-[210px]">
                  <Image
                    alt=""
                    src="/assets/icons/recommended_age.svg"
                    loading="lazy"
                    width={30}
                    height={30}
                    preview={false}
                  />
                  <div className="text-[12px] font-medium">Recommended Age</div>
                </div>

                <Form.Item name="recAge" className="m-0 w-full">
                  <Input
                    type="text"
                    className="max-h-[30px] !min-w-[150px] text-[14px] font-[500] text-black
        !border-none !outline-none !ring-0
        focus:!border-none focus:!outline-none focus:!ring-0
        shadow-none focus:shadow-none !pl-1"
                    placeholder="age"
                  />
                </Form.Item>
              </div> */}
              <div className="px-3 pb-3 w-full max-w-[400px] flex justify-between items-center gap-4">
                {/* Icon + Label */}
                <div className="flex items-center w-[450px] tablet:w-[260px]">
                  <Image
                    alt=""
                    src="/assets/icons/recommended_age.svg"
                    loading="lazy"
                    width={30}
                    height={30}
                    preview={false}
                  />
                  <div className="text-[12px] font-medium ml-2">Recommended Age</div>
                </div>

                {/* Min + Max Age Fields */}
                <div className="flex items-center gap-2 w-full">
                  <Form.Item name="minAge" className="m-0 w-full">
                    <Input
                      type="number"
                      className="max-h-[30px] !min-w-[60px] text-[14px] font-[500] text-black !border-none !outline-none !ring-0 focus:!border-none focus:!outline-none focus:!ring-0 shadow-none focus:shadow-none !pl-1"
                      placeholder="Min"
                    />
                  </Form.Item>

                  <span className="text-gray-500 text-[14px]">-</span>

                  <Form.Item name="maxAge" className="m-0 w-full">
                    <Input
                      type="number"
                      className="max-h-[30px] !min-w-[60px] text-[14px] font-[500] text-black !border-none !outline-none !ring-0 focus:!border-none focus:!outline-none focus:!ring-0 shadow-none focus:shadow-none !pl-1"
                      placeholder="Max"
                    />
                  </Form.Item>
                </div>
              </div>

              <div className="px-3 pb-3 w-full max-w-[400px] flex justify-between items-center gap-4">
                {/* Icon + Label */}
                <div className="flex items-center w-[450px] tablet:w-[260px]">
                  <Image
                    alt=""
                    src="/assets/icons/difficult.svg"
                    loading="lazy"
                    width={30}
                    height={30}
                    preview={false}
                  />
                  <div className="text-[12px] font-medium">Course Difficulty</div>
                </div>

                {/* Select Field */}
                <Form.Item
                  name="difficulty"
                  rules={[{ required: true, message: 'Select course type!' }]}
                  initialValue="EASY"
                  className="m-0 w-full"
                >
                  <Select
                    showSearch
                    placeholder="Select Difficulty"
                    optionFilterProp="label"
                    className="!min-w-[150px] h-full difficultySelectDropdown"
                    options={[
                      { value: 'EASY', label: 'Easy' },
                      { value: 'MEDIUM', label: 'Medium' },
                      { value: 'HARD', label: 'Hard' },
                      { value: 'EXPERT', label: 'Expert' },
                    ]}
                  />
                </Form.Item>
              </div>

              <SelectCourseDropdown />

              {/* <div className="px-3 pb-3 w-full max-w-[400px]
                grid grid-cols-[210px_1fr] items-center gap-4">
              <div className="flex items-center min-w-[210px]">
                <Image
                  alt=""
                  src="/assets/icons/rating.svg"
                  loading="lazy"
                  width={30}
                  height={30}
                  preview={false}
                />
                <div className="text-[12px] font-medium">Rating</div>
              </div>

              <Form.Item
                name="diffRating"
                className="m-0 w-full"
                rules={[
                  {
                    required: true,
                    message: 'Select difficulty!',
                  },
                ]}
              >
                <Rate className="!min-w-[150px] h-full" />
              </Form.Item>
            </div> */}

              {isFlowise && (
                <div className="px-3 pb-3 w-full max-w-[400px] flex justify-between items-center gap-4">
                  {/* Icon + Label */}
                  <div className="flex items-center w-[450px] tablet:w-[260px]">
                    <Image
                      alt=""
                      src="/assets/icons/level.svg"
                      loading="lazy"
                      width={30}
                      height={30}
                      preview={false}
                    />
                    <div className="text-[12px] font-medium">Levels</div>
                  </div>

                  {/* Input Field */}
                  <Form.Item
                    name="level"
                    className="m-0 w-full"
                    rules={[{ required: true, message: 'Please enter level!' }]}
                  >
                    <Input
                      type="number"
                      placeholder="Enter level"
                      className="!min-w-[150px] max-h-[30px] text-[14px] font-[500] text-black
        !border-none !outline-none !ring-0
        focus:!border-none focus:!outline-none focus:!ring-0
        shadow-none focus:shadow-none !pl-1"
                    />
                  </Form.Item>
                </div>
              )}

              {courseType === 'FINITE' && (
                <div className="px-3 pb-3 w-full max-w-[400px] flex justify-between items-center gap-4">
                  {/* Icon + Label */}
                  <div className="flex items-center w-[450px] tablet:w-[260px]">
                    <Image
                      alt=""
                      src="/assets/icons/time_type.svg"
                      loading="lazy"
                      width={30}
                      height={30}
                    />
                    <div className="text-[12px] font-medium">Duration</div>
                  </div>

                  {/* Input Field */}
                  <Form.Item name="duration" className="m-0 w-full">
                    <Input
                      type="text"
                      placeholder="1 Month"
                      className="max-h-[30px] !min-w-[150px] text-[14px] font-[500] text-black !border-none !outline-none !ring-0 focus:!border-none focus:!outline-none focus:!ring-0 shadow-none focus:shadow-none !pl-1"
                    />
                  </Form.Item>
                </div>
              )}

              {/* Shahmir told talha to do this  */}
              {courseType === 'FINITE' && (
                <div className="px-3 pb-3 w-full max-w-[400px] flex justify-between items-center gap-4">
                  {/* Icon + Label */}
                  <div className="flex items-center w-[450px] tablet:w-[260px]">
                    <Image
                      alt=""
                      src="/assets/icons/cost_per_month.svg"
                      loading="lazy"
                      width={30}
                      height={30}
                    />
                    <div className="text-[12px] font-medium">Cost Per Month</div>
                  </div>

                  {/* Input Field */}
                  <Form.Item name="costPerMonth" className="m-0 w-full">
                    <Input
                      type="text"
                      placeholder="200"
                      prefix="£"
                      className="max-h-[30px] !min-w-[150px] text-[14px] font-[500] text-black !border-none !outline-none !ring-0 focus:!border-none focus:!outline-none focus:!ring-0 shadow-none focus:shadow-none !pl-1"
                    />
                  </Form.Item>
                </div>
              )}

              <AddDocument uploadedFiles={uploadedFiles} setUploadedFiles={setUploadedFiles} />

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
                  className="flex justify-center items-center  text-[18px] font-[500] !text-white !bg-primary_color py-[20px] rounded-[21px] px-[20px] "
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

export default AddCourse;
