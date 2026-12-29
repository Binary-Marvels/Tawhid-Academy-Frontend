import {
 Button, Form, Image, Input, message, Select, Spin,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import {
  getCourseById,
  newImageAdd,
  updateCourse,
  updateCourseIllustration,
} from '../../services/courses';
import LmsFormHeader from '../Shared/LmsFormHeader/LmsFormHeader';
 import ChangeImage from '../Shared/ChangeImage/ChangeImage';
import { FileInterface } from '../Users/UserTable.interface';
import SelectSubjectDropdown from './SelectSubjectDropdown';
import SelectCourseDropdown from './SelectCourseDropdown';
import DocumentUpload from './DocumentUpload';
// Dynamically import ReactQuill (SSR disabled)
const ReactQuill = dynamic(() => import('react-quill'), {
  ssr: false,
});

const { TextArea } = Input;

function EditCourse() {
  const [form] = Form.useForm();
  const router = useRouter();
  const { returnUrl } = router.query;
  const { id }: any = router.query;
  const queryClient = useQueryClient();

  const [courseType, setCourseType] = useState<string | null>();
  const [illustration, setIllustration] = useState<any>();
  const [uploadedFiles, setUploadedFiles] = useState<any>();
  const [fileList, setFileList] = useState<FileInterface[]>([]);
  const [description, setDescription] = useState('');
  const [isFlowise, setIsFlowise] = useState<boolean>(false);

  const { data, isLoading, refetch } = useQuery(
    ['getCourseById', id],
    () => getCourseById({ courseId: Number(id) }),
    {
      onSuccess: (res: any) => {
        setIllustration(res?.course?.Illustration);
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

  const { mutate, isLoading: isLoadingMutation } = useMutation(updateCourse, {
    onSuccess: ({ message: responseMessage }: { message: string }) => {
      message.success({
        content: responseMessage,
        style: {
          marginTop: '55px',
        },
      });
      queryClient.invalidateQueries({ queryKey: ['getSubjects'] });
      form.resetFields();
      if (returnUrl) {
        router.push(returnUrl as string);
      } else {
        router.push(`/courses/course?id=${id}`);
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
    const subjectId = typeof values.subjectId === 'object' ? values?.subjectId?.value : values?.subjectId;
    const preReqCourseId = typeof values.preReqCourseId === 'object'
        ? values?.preReqCourseId?.value
        : values?.preReqCourseId;
    const recAge = values.minAge || values.maxAge ? `${values?.minAge} - ${values.maxAge}` : undefined;
    mutate({
      data: {
        title: values?.title,
        subjectId,
        recAge: recAge || '',
        durationType: courseType,
        preReqCourseId,
        difficulty: values?.difficulty,
        // diffRating: values?.diffRating,
        description: values?.description,
        ...(courseType === 'FINITE' ? { costPerMonth: values?.costPerMonth } : {}),
        ...(courseType === 'FINITE' ? { duration: values?.duration } : {}),
        ...(values?.level ? { level: values.level } : {}),
      },
      id,
    });
  };

  const { mutate: uploadPhoto } = useMutation(
    (formData: any) => (data?.course?.Illustration?.id
        ? updateCourseIllustration(data?.course?.Illustration?.id, formData)
        : newImageAdd({ courseId: data?.course?.id, formData })),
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

  useEffect(() => {
    if (data?.course?.description) {
      setDescription(data?.course?.description);
      form?.setFieldsValue({ description: data?.course?.description });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  useEffect(() => {
    setCourseType(data?.course?.durationType);
  }, [data?.course]);

  return (
    <Form
      layout="vertical"
      onFinish={onFinish}
      autoComplete="new-password"
      form={form}
      disabled={isLoading || isLoadingMutation}
      name="validateOnly"
      className="w-full h-full"
    >
      <Spin spinning={isLoadingMutation}>
        <div className="w-full h-full relative overflow-y-hidden">
          <LmsFormHeader title="Course Information" />

          {isLoading ? (
            <Spin className="flex justify-center items-center h-full w-full absolute" />
          ) : (
            <div className="w-full h-[calc(100vh-220px)] overflow-y-auto bg-white border rounded-br-[20px] rounded-bl-[20px] ">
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
                  {data?.course?.title && (
                    <Form.Item
                      name="title"
                      className="w-full input h-full"
                      initialValue={data?.course?.title}
                    >
                      <TextArea
                        defaultValue={data?.course?.title}
                        autoSize={{ minRows: 1 }}
                        className="pl-[15px] text-[32px] !font-[600] text-black !border-none !outline-none !ring-0 focus:!border-none focus:!outline-none focus:!ring-0 shadow-none focus:shadow-none resize-none"
                        placeholder="Enter Title"
                      />
                    </Form.Item>
                  )}
                </div>

                <SelectSubjectDropdown
                  form={form}
                  setIsFlowise={setIsFlowise}
                  initialValues={data?.course}
                  isEdit
                />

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
                  {data?.course?.durationType && (
                    <Form.Item
                      name="subjectType"
                      initialValue={data?.course?.durationType}
                      rules={[{ required: true, message: 'Select course type!' }]}
                      className="m-0 w-full"
                    >
                      <Select
                        showSearch
                        placeholder="Exp. Recurring / One Time"
                        optionFilterProp="label"
                        onChange={(e: any) => setCourseType(e)}
                        className="bg-[#FFCC00] text-black !min-w-[150px] rounded-full !border-[#FFCC00] typeSelectCourse"
                        options={[
                          { value: 'FINITE', label: 'Finite' },
                          { value: 'INFINITE', label: 'Infinite' },
                        ]}
                      />
                    </Form.Item>
                  )}
                </div>

                {/* <div className="px-3 pb-3 w-full max-w-[400px]
                 grid grid-cols-[210px_1fr] items-center gap-4">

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

                  {data?.course?.recAge && (
                    <Form.Item name="recAge" initialValue={data?.course?.recAge} className="m-0">
                      <Input
                        type="text"
                        className="max-h-[30px] !min-w-[150px] text-[14px] font-[500] text-black
          !border-none !outline-none !ring-0
          focus:!border-none focus:!outline-none focus:!ring-0
          shadow-none focus:shadow-none !pl-1"
                        placeholder="Enter age"
                      />
                    </Form.Item>
                  )}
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
                    <Form.Item
                      name="minAge"
                      initialValue={
                        data?.course?.recAge?.split('-')[0]
                        && Number(data?.course.recAge.split('-')[0])
                      }
                      className="m-0 w-full"
                    >
                      <Input
                        type="number"
                        className="max-h-[30px] !min-w-[60px] text-[14px] font-[500] text-black
          !border-none !outline-none !ring-0
          focus:!border-none focus:!outline-none focus:!ring-0
          shadow-none focus:shadow-none !pl-1"
                        placeholder="Min"
                      />
                    </Form.Item>

                    <span className="text-gray-500 text-[14px]">-</span>

                    <Form.Item
                      name="maxAge"
                      initialValue={
                        data?.course?.recAge?.split('-')[1]
                        && Number(data?.course.recAge.split('-')[1])
                      }
                      className="m-0 w-full"
                    >
                      <Input
                        type="number"
                        className="max-h-[30px] !min-w-[60px] text-[14px] font-[500] text-black
          !border-none !outline-none !ring-0
          focus:!border-none focus:!outline-none focus:!ring-0
          shadow-none focus:shadow-none !pl-1"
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
                    rules={[
                      {
                        required: true,
                        message: 'Select course type!',
                      },
                    ]}
                    initialValue={data?.course?.difficulty}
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

                <SelectCourseDropdown initialValues={data?.course} />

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
                  className="m-0"
                  initialValue={data?.course?.diffRating}
                  rules={[
                    {
                      required: true,
                      message: 'Select difficulty!',
                    },
                  ]}
                >
                  <Rate />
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
                        className="max-h-[30px] !min-w-[150px] text-[14px] font-[500] text-black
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
                        preview={false}
                      />
                      <div className="text-[12px] font-medium">Duration</div>
                    </div>

                    {/* Input Field */}
                    <Form.Item
                      name="duration"
                      className="m-0 w-full"
                      initialValue={data?.course?.duration}
                      rules={[{ required: true, message: 'Select duration!' }]}
                    >
                      <Input
                        type="text"
                        placeholder="1 Month"
                        defaultValue={data?.course?.duration}
                        className="max-h-[30px] !min-w-[150px] text-[14px] font-[500] text-black
        !border-none !outline-none !ring-0
        focus:!border-none focus:!outline-none focus:!ring-0
        shadow-none focus:shadow-none !pl-1"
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
                        preview={false}
                      />
                      <div className="text-[12px] font-medium">Cost Per Month</div>
                    </div>

                    {/* Input Field */}
                    <Form.Item
                      name="costPerMonth"
                      className="m-0 w-full"
                      initialValue={data?.course?.costPerMonth}
                      rules={[{ required: true, message: 'Select cost per month!' }]}
                    >
                      <Input
                        type="text"
                        placeholder="200"
                        defaultValue={data?.course?.costPerMonth}
                        prefix="£"
                        className="max-h-[30px] !min-w-[150px] text-[14px] font-[500] text-black
        !border-none !outline-none !ring-0
        focus:!border-none focus:!outline-none focus:!ring-0
        shadow-none focus:shadow-none !pl-1"
                      />
                    </Form.Item>
                  </div>
                )}

                <DocumentUpload
                  illustration={illustration}
                  refetch={refetch}
                  isUpdate
                  illustrationId={data?.course?.Illustration?.id}
                  setIllustration={setIllustration}
                  uploadedFiles={uploadedFiles}
                  setUploadedFiles={setUploadedFiles}
                  initialValues={data?.course}
                />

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
          )}
        </div>
      </Spin>
    </Form>
  );
}

export default EditCourse;
