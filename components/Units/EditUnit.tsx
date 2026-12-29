/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-bitwise */
/* eslint-disable no-plusplus */
/* eslint-disable react/prop-types */
import {
 Button, Form, Image, Input, message, Select, Spin,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useInfiniteQuery, useMutation, useQuery } from 'react-query';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import { CloseOutlined } from '@ant-design/icons';
import LmsFormHeader from '../Shared/LmsFormHeader/LmsFormHeader';
import { getUnit, updateUnit } from '../../services/units';
import ChangeImage from '../Shared/ChangeImage/ChangeImage';
import { FileInterface } from '../Users/UserTable.interface';
import { getCourses, newImageAdd, updateCourseIllustration } from '../../services/courses';
import { Courses } from '../Calender/AddEventForm/AddEventInterface';
import UnitDocumentUpload from './DocumentUpload';
// Dynamically import ReactQuill (SSR disabled)
const ReactQuill = dynamic(() => import('react-quill'), {
  ssr: false,
});

const colorPalette = [
  '#D6B3FF', // Purple
  '#40C4FF', // Blue
  '#FFD54F', // Yellow
  '#81C784', // Green
  '#FF8A65', // Orange
  '#A1887F', // Brown
  '#90CAF9', // Light Blue
  '#F48FB1', // Pink
  '#CE93D8', // Violet
  '#FFB74D', // Amber
];

const { TextArea } = Input;

function EditUnit() {
  const router = useRouter();
  const { id } = router.query;
  const { returnUrl } = router.query;
  const [form] = Form.useForm();
  const [illustration, setIllustration] = useState<any>();
  const [uploadedFiles, setUploadedFiles] = useState<any>();
  const [fileList, setFileList] = useState<FileInterface[]>([]);
  const [description, setDescription] = useState('');
  const [extraCourseOptions, setExtraCourseOptions] = useState<any[]>([]);

  const { data, isLoading, refetch } = useQuery(
    ['get-unit-by-id', id],
    () => getUnit({ id: Number(id) }),
    {
      onSuccess: (res: any) => {
        setIllustration(res?.data?.Illustration);
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      enabled: !!id,
      refetchOnWindowFocus: false,
    },
  );

  const {
    data: courseData,
    isLoading: courseLoading,
    fetchNextPage: fetchNextPageCourse,
    hasNextPage: hasNextPageCourse,
  } = useInfiniteQuery(
    ['courses'],
    ({ pageParam = 0 }) => getCourses({
        skip: pageParam,
        take: 10,
      }),
    {
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
    },
  );

  const flattedCourseData = courseData?.pages?.flatMap((page) => page?.courses) || [];

  const handleLoadMoreCourses = (event: any) => {
    event.stopPropagation();
    if (hasNextPageCourse) {
      fetchNextPageCourse();
    }
  };

  const getColorByCourse = (input: string): string => {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      hash = input.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % colorPalette.length;
    return colorPalette[index];
  };
  const mergedCourses = [
    ...extraCourseOptions,
    ...flattedCourseData.map((item: Courses) => ({
      key: item?.id,
      label: item?.title,
      value: item?.id,
      color: getColorByCourse(String(item?.id)),
    })),
  ];

  // Step 2: Deduplicate by `value` (course ID)
  const uniqueCourseOptions = Array.from(
    new Map(mergedCourses?.map((course) => [course?.value, course]))?.values(),
  );

  // Step 3: Final courseOptions with "Load More" button
  const courseOptions = [
    ...uniqueCourseOptions,
    ...(hasNextPageCourse
      ? [
          {
            label: (
              <div className="flex justify-start items-start w-full">
                <Button type="link" onClick={handleLoadMoreCourses} className="w-full">
                  {courseLoading ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            ),
            value: 'load_more',
          },
        ]
      : []),
  ];

  useEffect(() => {
    if (data?.data?.Course?.length) {
      const missingCourses = data?.data?.Course?.filter(
        (c: any) => !flattedCourseData?.some((f: any) => f?.id === c?.id),
      );

      if (missingCourses.length > 0) {
        const extraOptions = missingCourses?.map((item: any) => ({
          key: item?.id,
          label: item?.title,
          value: item?.id,
          color: getColorByCourse(String(item?.id)),
        }));
        setExtraCourseOptions(extraOptions);
      }
    }
  }, [data, flattedCourseData]);

  const courseMap = Object.fromEntries(courseOptions?.map((opt) => [opt?.value, opt]));

  const tagRender = (props: any) => {
    const {
 label, value, closable, onClose,
} = props;
    const course: any = courseMap[value as string];
    const backgroundColor = course?.color || '#E0E0E0';

    return (
      <span
        style={{
          backgroundColor,
          borderRadius: '999px',
          padding: '4px 14px',
          display: 'inline-flex',
          alignItems: 'center',
          color: '#000',
          marginRight: '6px',
          fontWeight: 500,
          maxWidth: '100%',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          flexWrap: 'wrap',
        }}
      >
        {label.length > 15 ? `${label.slice(0, 12)}...` : label}
        {closable && (
          <button
            type="button"
            onClick={onClose}
            style={{
              marginLeft: 8,
              cursor: 'pointer',
              fontWeight: 'bold',
              background: 'none',
              border: 'none',
              padding: 0,
            }}
            aria-label="Remove"
          >
            <CloseOutlined />
          </button>
        )}
      </span>
    );
  };

  const { mutate, isLoading: isUpdateLoading } = useMutation(updateUnit, {
    onSuccess: (res: any) => {
      message.success(res?.message);
      if (returnUrl) {
        router.push(returnUrl as string);
      } else {
        router.push(`/units/unit?id=${id}`);
      }
    },
    onError: (err: any) => {
      message.error(err?.message);
    },
  });

  const { mutate: uploadPhoto } = useMutation(
    (formData: any) => (data?.data?.Illustration?.id
        ? updateCourseIllustration(data?.data?.Illustration?.id, formData)
        : newImageAdd({ unitId: data?.data?.id, formData })),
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
    const courseIds = values?.course?.map((course: any) => (course?.id ? course?.id : course));

    const value = {
      unitId: Number(id),
      title: values?.title,
      courseIds: JSON.stringify(courseIds),
      description: values?.description,
      difficulty: values?.difficulty,
    };

    mutate(value);
  };

  useEffect(() => {
    if (data?.data?.description) {
      setDescription(data?.data?.description);
      setIllustration(data?.data?.Illustration);
      form?.setFieldsValue({ description: data?.data?.description });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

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
      <Spin spinning={isUpdateLoading}>
        <div className="w-full h-full relative overflow-y-hidden">
          <LmsFormHeader title="Unit Information" />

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
                  {data?.data?.title && (
                    <Form.Item
                      name="title"
                      className="w-full input h-full"
                      initialValue={data?.data?.title}
                    >
                      <TextArea
                        defaultValue={data?.data?.title}
                        autoSize={{ minRows: 1 }}
                        className="pl-[15px] text-[32px] !font-[600] text-black !border-none !outline-none !ring-0 focus:!border-none focus:!outline-none focus:!ring-0 shadow-none focus:shadow-none resize-none"
                        placeholder="Enter Title"
                      />
                    </Form.Item>
                  )}
                </div>

                {data?.data?.Course && (
                  <div className="px-3 pb-3 w-full flex justify-between items-start gap-4">
                    {/* Icon + Label */}
                    <div className="flex items-center w-[197px] tablet:w-[145px] shrink-0 pt-1">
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

                    {/* Multi-Select Input */}
                    <Form.Item
                      name="course"
                      initialValue={data?.data?.Course?.map((item: any) => item?.id)}
                      className="m-0 !w-full"
                      rules={[
                        {
                          required: true,
                          message: 'Select your course!',
                        },
                      ]}
                    >
                      <Select
                        showSearch
                        mode="multiple"
                        maxTagCount="responsive"
                        placeholder="Exp. Beginner Qaida"
                        optionFilterProp="label"
                        options={courseOptions}
                        tagRender={tagRender}
                        onSelect={(value) => {
                          if (value === 'load_more') {
                            fetchNextPageCourse();
                          }
                        }}
                        className="!w-full no-border-select"
                      />
                    </Form.Item>
                  </div>
                )}

                <div className="px-3 mb-3 w-full max-w-[400px] flex justify-between items-center gap-4">
                  {/* Icon + Label */}
                  <div className="flex items-center w-[460px] tablet:w-[260px]">
                    <Image
                      alt=""
                      src="/assets/icons/difficult.svg"
                      loading="lazy"
                      width={30}
                      height={30}
                      preview={false}
                    />
                    <div className="text-[12px] font-medium">Difficulty</div>
                  </div>

                  {/* Select Input */}
                  <Form.Item
                    name="difficulty"
                    className="!w-full m-0 difficultySelectDropdown"
                    initialValue={data?.data?.difficulty}
                    rules={[
                      {
                        required: true,
                        message: 'Select difficulty!',
                      },
                    ]}
                  >
                    <Select
                      showSearch
                      placeholder="Select Difficulty"
                      optionFilterProp="label"
                      options={[
                        {
                          value: 'EASY',
                          label: 'Easy',
                        },
                        {
                          value: 'MEDIUM',
                          label: 'Medium',
                        },
                        {
                          value: 'HARD',
                          label: 'Hard',
                        },
                        {
                          value: 'EXPERT',
                          label: 'Expert',
                        },
                      ]}
                      className="!min-w-[150px]"
                    />
                  </Form.Item>
                </div>

                <UnitDocumentUpload
                  illustration={illustration}
                  refetch={refetch}
                  isUpdate
                  illustrationId={data?.data?.Illustration?.id}
                  setIllustration={setIllustration}
                  uploadedFiles={uploadedFiles}
                  setUploadedFiles={setUploadedFiles}
                  initialValues={data?.data}
                />

                {/* Editor and save button */}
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

export default EditUnit;
