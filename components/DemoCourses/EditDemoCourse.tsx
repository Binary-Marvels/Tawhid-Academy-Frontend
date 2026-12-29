/* eslint-disable @typescript-eslint/no-shadow */
/* eslint-disable no-nested-ternary */
import {
  Button, Checkbox, Form, Image, Input, message, Select, Spin, Upload,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import { CloseOutlined } from '@ant-design/icons';
import LmsFormHeader from '../Shared/LmsFormHeader/LmsFormHeader';
 import ChangeImage from '../Shared/ChangeImage/ChangeImage';
import { FileInterface } from '../Users/UserTable.interface';
import DocumentUpload from '../Courses/DocumentUpload';
import { getDemoCourseById, updateDemoCourse, updateDemoCourseDocs } from '../../services/demoCourse';
import { newImageAdd, updateCourseIllustration } from '../../services/courses';
import CourseSelect from './CourseSelect';
import { deleteFile } from '../../services/units';
// Dynamically import ReactQuill (SSR disabled)
const ReactQuill = dynamic(() => import('react-quill'), {
  ssr: false,
});

const { TextArea } = Input;

function EditDemoCourse() {
  const [form] = Form.useForm();
  const router = useRouter();
  const { returnUrl } = router.query;
  const { id }: any = router.query;
  const queryClient = useQueryClient();
  const [illustration, setIllustration] = useState<any>();
  const [fileList, setFileList] = useState<FileInterface[]>([]);
  const [usePdfSlides, setUsePdfSlides] = useState<boolean>(false);
  const [pdfFileList, setPdfFileList] = useState<any[]>([]);
  const [existingPdfSlide, setExistingPdfSlide] = useState<any>(null);

  const { data, isLoading, refetch } = useQuery(
    ['get-demo-course-by-id', id],
    () => getDemoCourseById({ courseId: Number(id) }),
    {
      onSuccess: (res: any) => {
        setIllustration(res?.demoCourse?.Illustration);
        if (res?.demoCourse?.DemoCourseSlides) {
          setExistingPdfSlide(res?.demoCourse?.DemoCourseSlides);
          setUsePdfSlides(true);
        }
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
      refetchOnMount: true,
      staleTime: 0,
      cacheTime: 0,
    },
  );

  const { mutate, isLoading: isLoadingMutation } = useMutation(updateDemoCourse, {
    onSuccess: ({ message: responseMessage }: { message: string }) => {
      message.success({
        content: responseMessage,
        style: {
          marginTop: '55px',
        },
      });
      queryClient.invalidateQueries({ queryKey: ['get-demo-courses'] });
      form.resetFields();
      if (returnUrl) {
        router.push(returnUrl as string);
      } else {
        router.push(`/demo-courses/course?id=${id}`);
      }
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
    const recAge = values.minAge || values.maxAge ? `${values?.minAge} - ${values.maxAge}` : undefined;
    mutate({
      data: {
        title: values?.title,
        courseId: values?.courseId?.value ? values?.courseId?.value : values?.courseId,
        recAge: recAge || '',
        difficulty: values?.difficulty,
        ...(!usePdfSlides && { slideDeck: values?.slideDeck }),
        description: values?.description,
        noOfSlides: values?.noOfSlides,
        ...(values?.teacherNotes && { teacherNotes: values?.teacherNotes }),
      },
      id,
    });
  };

  const { mutate: uploadPhoto } = useMutation(
    (formData: any) => (data?.demoCourse?.Illustration?.id
      ? updateCourseIllustration(data?.demoCourse?.Illustration?.id, formData)
      : newImageAdd({ demoCourseId: data?.course?.id, formData })),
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

  // Mutation for uploading video
  const { mutate: addDoc, isLoading: uploadingDoc } = useMutation(
    (data: any) => updateDemoCourseDocs({ courseId: id, data }),
    {
      onSuccess: (res) => {
        refetch();
        message.success(res?.message);
      },
      onError: (err: any) => {
        message.error({
          content: err?.response?.data.message || 'Could not upload the video',
          style: {
            width: 600,
            margin: 'auto',
            textAlign: 'center',
            marginTop: '55px',
          },
        });
      },
    },
  );

  // Mutation for deleting video files
  const { mutate: onDeleteExistingFile, isLoading: isDeleting } = useMutation(
    (fileId: number) => deleteFile({ fileId }),
    {
      onSuccess: (res) => {
        message.success(res?.message);
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message || 'Failed to delete file');
      },
    },
  );

  useEffect(() => {
    if (data?.demoCourse) {
      form?.setFieldsValue({
        courseId: {
          value: data?.demoCourse?.Course?.id,
          label: data?.demoCourse?.Course?.name,
        },
      });
      form?.setFieldsValue({ slideDeck: data?.demoCourse?.slideDeck });
      form?.setFieldsValue({ description: data?.demoCourse?.description });
      form?.setFieldsValue({ noOfSlides: data?.demoCourse?.noOfSlides });
      form?.setFieldsValue({ teacherNotes: data?.demoCourse?.teacherNotes });
      if (data?.demoCourse?.DemoCourseSlides) {
        setExistingPdfSlide(data?.demoCourse?.DemoCourseSlides);
        setUsePdfSlides(true);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  // Handle PDF slide upload
  const handlePdfSlideUpload = (file: any) => {
    const formData = new FormData();
    formData.append('slides', file.originFileObj || file);
    addDoc(formData);
    return false;
  };

  // Handle PDF slide change
  const handlePdfSlideChange = (info: any) => {
    const { fileList: newFileList } = info;
    setPdfFileList(newFileList);

    if (newFileList.length > 0 && newFileList[0].originFileObj) {
      handlePdfSlideUpload(newFileList[0].originFileObj);
    }
  };

  const handleRemovePdfSlide = (slideId: number) => {
    onDeleteExistingFile(slideId);
    setExistingPdfSlide(null);
  };

  return (
    <Form
      layout="vertical"
      onFinish={onFinish}
      autoComplete="new-password"
      form={form}
      disabled={isLoading || isLoadingMutation || isDeleting}
      name="validateOnly"
      className="w-full h-full"
    >
      <Spin spinning={isLoadingMutation}>
        <div className="w-full h-full relative overflow-y-hidden">
          <LmsFormHeader title="Demo Course Information" />

          {isLoading ? (
            <Spin className="flex justify-center items-center h-full w-full absolute" />
          ) : (
            <div className="w-full h-[calc(100vh-185px)] overflow-y-auto bg-white border rounded-br-[20px] rounded-bl-[20px] ">
              <div>
                <div className="flex justify-center items-center w-full h-[300px] relative object-cover">
                  <Image
                    loading="lazy"
                    src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${illustration?.url}`}
                    alt="img"
                    preview={false}
                    placeholder="blur"
                    className="object-cover !h-[300px] w-full"
                  />

                  <div className="flex justify-center items-center absolute bottom-3 right-3">
                    <ChangeImage
                      fileList={fileList}
                      uploadButtonMutate
                      uploadImg={uploadPhoto}
                      setFileList={setFileList}
                      aspect={4 / 1}
                      imageUrlFromBackend={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${illustration?.url}`}
                    />
                  </div>
                </div>
              </div>

              <div className="px-[58px] py-[20px] mobile:px-[20px]">
                <div className="py-[20px]">
                  {data?.demoCourse?.title && (
                    <Form.Item
                      name="title"
                      className="w-full input h-full"
                      initialValue={data?.demoCourse?.title}
                    >
                      <TextArea
                        defaultValue={data?.demoCourse?.title}
                        autoSize={{ minRows: 1 }}
                        className="pl-[15px] text-[32px] !font-[600] text-black !border-none !outline-none !ring-0 focus:!border-none focus:!outline-none focus:!ring-0 shadow-none focus:shadow-none resize-none"
                        placeholder="Enter Title"
                      />
                    </Form.Item>
                  )}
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
                      name="minAge"
                      initialValue={
                        data?.demoCourse?.recAge?.split('-')[0]
                        && Number(data?.demoCourse.recAge.split('-')[0])
                      }
                      className="m-0 w-full"
                    >
                      <Input
                        type="number"
                        className="max-h-[30px] !min-w-[60px] text-[14px] font-[500] text-black !border-none !outline-none !ring-0 focus:!border-none focus:!outline-none focus:!ring-0 shadow-none focus:shadow-none !pl-1"
                        placeholder="Min"
                      />
                    </Form.Item>

                    <span className="text-gray-500 text-[14px]">-</span>

                    <Form.Item
                      name="maxAge"
                      initialValue={
                        data?.demoCourse?.recAge?.split('-')[1]
                        && Number(data?.demoCourse.recAge.split('-')[1])
                      }
                      className="m-0 w-full"
                    >
                      <Input
                        type="number"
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
                    rules={[
                      {
                        required: true,
                        message: 'Select course type!',
                      },
                    ]}
                    initialValue={data?.demoCourse?.difficulty}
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

                <DocumentUpload
                  type="DEMO_COURSE"
                  refetch={refetch}
                  initialValues={data?.demoCourse}
                />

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
                        setExistingPdfSlide(null);
                      }
                    }}
                  >
                    <span className="text-[12px] font-medium">
                      Upload PDF instead of Slide Deck URL
                    </span>
                  </Checkbox>
                </div>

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

                    <div>
                      {existingPdfSlide && !pdfFileList.length ? (
                        <div className="cursor-pointer flex items-center justify-between w-full max-w-sm rounded py-1">
                          <div className="flex items-center">
                            <span className="truncate max-w-[150px] text-[14px] font-medium">
                              {existingPdfSlide?.name
                                ?.split('/')
                                .pop()
                                ?.replace(/^[^-]+-/, '')
                                || existingPdfSlide?.url
                                  ?.split('/')
                                  .pop()
                                  ?.replace(/^[^-]+-/, '')}
                            </span>
                          </div>
                          <CloseOutlined
                            className="text-red-500 hover:text-red-700 ml-2 cursor-pointer"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleRemovePdfSlide(existingPdfSlide?.id);
                            }}
                          />
                        </div>
                      ) : (
                        <Upload
                          name="file"
                          accept=".pdf,application/pdf"
                          maxCount={1}
                          beforeUpload={() => false}
                          showUploadList={false}
                          onChange={handlePdfSlideChange}
                          fileList={pdfFileList}
                        >
                          {pdfFileList?.length > 0 ? (
                            uploadingDoc ? (
                              <p className="text-[14px] font-medium">Uploading...</p>
                            ) : (
                              <div className="cursor-pointer flex items-center justify-between w-full max-w-sm rounded py-1">
                                <div className="flex items-center">
                                  <span className="truncate max-w-[150px] text-[14px] font-medium">
                                    {pdfFileList[0]?.name}
                                  </span>
                                </div>
                                <CloseOutlined
                                  className="text-red-500 hover:text-red-700 ml-2"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setPdfFileList([]);
                                  }}
                                />
                              </div>
                            )
                          ) : (
                            <p className="cursor-pointer text-[14px] font-medium">
                              Click to upload PDF
                            </p>
                          )}
                        </Upload>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="px-3 mb-5 w-full max-w-[400px] flex justify-between items-start gap-4">
                    <div className="flex items-center w-[450px] tablet:w-[260px]">
                      <Image
                        alt="slide deck"
                        src="/assets/icons/slide_deck.svg"
                        loading="lazy"
                        width={30}
                        height={30}
                        preview={false}
                      />
                      <div className="text-[12px] font-medium">Slide Deck</div>
                    </div>

                    <Form.Item
                      name="slideDeck"
                      className="m-0 w-full"
                      rules={[{ required: !usePdfSlides, message: 'Please enter slideDeck!' }]}
                    >
                      <Input
                        type="text"
                        placeholder="Exp. Slide Deck"
                        className="max-h-[30px] text-[14px] font-medium text-black truncate !border-none !outline-none !ring-0 focus:!border-none focus:!outline-none focus:!ring-0 shadow-none focus:shadow-none !pl-1"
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
                      className="max-h-[30px] text-[14px] font-medium text-black
                        !border-none !outline-none !ring-0
                        focus:!border-none focus:!outline-none focus:!ring-0
                        shadow-none focus:shadow-none !pl-1"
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

                <div className="font-semibold text-[32px] leading-10 px-[12px]">
                  Teachers Notes:
                </div>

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
                    className="flex justify-center items-center  text-[18px] font-[500] !text-white !bg-primary_color hover:!bg-primary_color py-[20px] rounded-[21px] px-[20px] "
                  >
                    Save
                  </Button>
                </div>
              </div>
            </div>
          )}
        </div>
      </Spin>
    </Form>
  );
}

export default EditDemoCourse;
