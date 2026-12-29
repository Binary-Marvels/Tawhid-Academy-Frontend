import {
  Button, Checkbox, Form, Image, Input, message, Select, Spin, Upload,
} from 'antd';
import React, { useState } from 'react';
import { useMutation } from 'react-query';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import { DeleteOutlined } from '@ant-design/icons';
import LmsFormHeader from '../Shared/LmsFormHeader/LmsFormHeader';
import AddImage from '../Shared/AddImage/AddImage';
import { FileInterface } from '../Shared/FileInterface/File.interface';
import AddDocument from '../Shared/AddDocument/AddDocument';
import { addDemoCourse } from '../../services/demoCourse';
import CourseSelect from './CourseSelect';
// Dynamically import ReactQuill (SSR disabled)
const ReactQuill = dynamic(() => import('react-quill'), {
  ssr: false,
});

const { TextArea } = Input;

function AddDemoCourse() {
  const [form] = Form.useForm();
  const router = useRouter();
  const [uploadedFiles, setUploadedFiles] = useState<any>();
  const [fileList, setFileList] = useState<FileInterface[]>([]);
  const [usePdfSlides, setUsePdfSlides] = useState<boolean>(false);
  const [pdfFileList, setPdfFileList] = useState<any[]>([]);

  const { mutate, isLoading } = useMutation(addDemoCourse, {
    onSuccess: (res) => {
      message.success(res?.message);
      form.resetFields();
      setPdfFileList([]);
      setUsePdfSlides(false);
      router.push(`/demo-courses/course?id=${res?.demoCourse?.id}&&name=${res?.demoCourse?.title}`);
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
    let slideDeckUrl = '';

    if (usePdfSlides) {
      if (pdfFileList.length === 0) {
        return message.error('Please upload a PDF file for slides');
      }
    } else {
      if (!values?.slideDeck) {
        return message.error('Please enter slide deck URL');
      }
      const slideDeckValue = values?.slideDeck || '';
      const srcMatch = slideDeckValue.match(/<iframe[^>]*src=["']([^"']+)["'][^>]*>/);
      slideDeckUrl = srcMatch ? srcMatch[1] : slideDeckValue;
    }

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

    formData.append('title', values?.title);
    formData.append('recAge', `${values?.minAge} - ${values?.maxAge}`);
    formData.append('courseId', values?.courseId);
    formData.append('difficulty', values?.difficulty);
    // formData.append('slideDeck', values?.slideDeck);
    if (usePdfSlides) {
      formData.append('slides', pdfFileList[0].originFileObj as unknown as File);
    } else {
      formData.append('slideDeck', slideDeckUrl);
    }
    formData.append('noOfSlides', values?.noOfSlides);
    formData.append('description', values?.description);
    formData.append('noOfSlides', values?.noOfSlides);
    formData.append('teacherNotes', values?.teacherNotes);

    mutate(formData);
    return null;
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
          <LmsFormHeader title="Demo Course Information" />

          <div className="w-full h-[calc(100vh-185px)] overflow-y-auto bg-white border rounded-br-[20px] rounded-bl-[20px] ">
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

              <div className="px-3 pb-3 w-full max-w-[400px] flex justify-between items-start gap-4">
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
                  <div className="text-[12px] font-medium">Course</div>
                </div>

                {/* Select Input */}
                <Form.Item
                  name="courseId"
                  className="m-0 !w-full"
                  rules={[
                    {
                      required: true,
                      message: 'Select your course!',
                    },
                  ]}
                >
                  <CourseSelect />
                </Form.Item>
              </div>

              <div className="px-3 pb-3 w-full max-w-[400px] flex justify-between items-start gap-4">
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
                  <Form.Item
                    rules={[{ required: true, message: 'Min Age is Required' }]}
                    name="minAge"
                    className="m-0 w-full"
                  >
                    <Input
                      type="number"
                      min={0}
                      className="max-h-[30px] !min-w-[60px] text-[14px] font-[500] text-black !border-none !outline-none !ring-0 focus:!border-none focus:!outline-none focus:!ring-0 shadow-none focus:shadow-none !pl-1"
                      placeholder="Min"
                      onChange={() => form.validateFields(['maxAge'])}
                    />
                  </Form.Item>

                  <span className="text-gray-500 text-[14px]">-</span>

                  <Form.Item
                    rules={[
                      { required: true, message: 'Max Age is Required' },
                      ({ getFieldValue }) => ({
                        validator(_, value) {
                          const minAge = getFieldValue('minAge');

                          if (!value || minAge === undefined) {
                            return Promise.resolve();
                          }

                          if (Number(value) < Number(minAge)) {
                            return Promise.reject(new Error('Max age cannot be less than min age'));
                          }

                          return Promise.resolve();
                        },
                      }),
                    ]}
                    name="maxAge"
                    className="m-0 w-full"
                  >
                    <Input
                      type="number"
                      min={0}
                      className="max-h-[30px] !min-w-[60px] text-[14px] font-[500] text-black !border-none !outline-none !ring-0 focus:!border-none focus:!outline-none focus:!ring-0 shadow-none focus:shadow-none !pl-1"
                      placeholder="Max"
                    />
                  </Form.Item>
                </div>
              </div>

              <div className="px-3 pb-3 w-full max-w-[400px] flex justify-between items-start gap-4">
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

              <AddDocument uploadedFiles={uploadedFiles} setUploadedFiles={setUploadedFiles} />

              {/* Slide Deck Type Selector */}
              <div className="px-3 mb-3 w-full max-w-[400px]">
                <Checkbox
                  checked={usePdfSlides}
                  onChange={(e) => {
                    setUsePdfSlides(e.target.checked);
                    // Clear the opposite field when switching
                    if (e.target.checked) {
                      form.setFieldsValue({ slideDeck: undefined });
                    } else {
                      setPdfFileList([]);
                    }
                  }}
                >
                  <span className="text-[12px] font-medium">
                    Upload PDF instead of Slide Deck URL
                  </span>
                </Checkbox>
              </div>

              {/* Conditional Slide Deck Input */}
              {usePdfSlides ? (
                <div className="px-3 mb-5 w-full flex justify-start items-start gap-4">
                  <div className="flex items-center w-[196px] tablet:w-[150px] shrink-0">
                    <Image
                      alt=""
                      src="/assets/icons/slide_deck.svg"
                      loading="lazy"
                      width={30}
                      height={30}
                      preview={false}
                    />
                    <div className="text-[12px] font-medium">Slide Deck PDF</div>
                  </div>

                  <div className="min-w-0 w-full">
                    <Upload
                      name="file"
                      accept=".pdf,application/pdf"
                      maxCount={1}
                      beforeUpload={() => false}
                      showUploadList={false}
                      onChange={(e) => setPdfFileList(e?.fileList)}
                      fileList={pdfFileList}
                    >
                      {pdfFileList?.length > 0 ? (
                        <div className="flex items-center justify-between w-full gap-2">
                          <p className="cursor-pointer flex items-center text-[14px] font-medium">
                            <span className="inline-block max-w-[200px] tablet:max-w-[100px] truncate">
                              {pdfFileList[0]?.name}
                            </span>
                          </p>
                          <Button
                            icon={<DeleteOutlined />}
                            type="text"
                            className="shrink-0"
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
                </div>
              ) : (
                <div className="px-3 mb-5 w-full max-w-[400px] flex justify-between items-start gap-4">
                  {/* Icon + Label */}
                  <div className="flex items-center w-[450px] tablet:w-[260px]">
                    <Image
                      alt=""
                      src="/assets/icons/slide_deck.svg"
                      loading="lazy"
                      width={30}
                      height={30}
                      preview={false}
                    />
                    <div className="text-[12px] font-medium">Slide Deck</div>
                  </div>

                  {/* Slide Deck Input */}
                  <Form.Item
                    name="slideDeck"
                    className="m-0 w-full"
                    rules={[{ required: true, message: 'Please enter slide deck!' }]}
                  >
                    <Input
                      type="text"
                      className="max-h-[30px] text-[14px] font-medium text-black !border-none !outline-none !ring-0 focus:!border-none focus:!outline-none focus:!ring-0 shadow-none focus:shadow-none !pl-1"
                      placeholder="Exp. Slide Deck"
                    />
                  </Form.Item>
                </div>
              )}

              <div className="px-3 mb-5 w-full max-w-[400px] flex justify-between items-start gap-4">
                {/* Icon + Label */}
                <div className="flex items-center w-[450px] tablet:w-[260px]">
                  <Image
                    alt=""
                    src="/assets/icons/generalInformation.svg"
                    loading="lazy"
                    width={15}
                    height={15}
                    preview={false}
                    className="mb-[10px] ml-[7px]"
                  />
                  <div className="text-[12px] font-medium pl-[15px]">No. Of Slides</div>
                </div>

                {/* Slide Deck Input */}
                <Form.Item
                  name="noOfSlides"
                  className="m-0 w-full"
                  rules={[{ required: true, message: 'Please enter no. of slides!' }]}
                >
                  <Input
                    type="number"
                    className="max-h-[30px] text-[14px] font-medium text-black !border-none !outline-none !ring-0 focus:!border-none focus:!outline-none focus:!ring-0 shadow-none focus:shadow-none !pl-1"
                    placeholder="4"
                  />
                </Form.Item>
              </div>

              <div className="font-semibold text-[32px] leading-10 px-[12px]">Description:</div>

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

              <div className="font-semibold text-[32px] leading-10 px-[12px]">Teachers Notes:</div>

              {/* Teacher's notes editor */}
              <div className="px-[12px] mt-8 mb-5">
                <Form.Item name="teacherNotes">
                  <ReactQuill
                    theme="snow"
                    onChange={(val) => {
                      form?.setFieldsValue({ teacherNotes: val }); // Sync with Ant Form
                    }}
                    className="custom-quill-editor bg-white rounded-[18px]"
                    placeholder="Teacher's notes........."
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

export default AddDemoCourse;
