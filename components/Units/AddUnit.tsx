/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/prop-types */
/* eslint-disable no-bitwise */
/* eslint-disable no-plusplus */
import {
 Button, Form, Image, Input, message, Select, Spin,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useInfiniteQuery, useMutation } from 'react-query';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import { CloseOutlined } from '@ant-design/icons';
import AddDocument from '../Shared/AddDocument/AddDocument';
import AddImage from '../Shared/AddImage/AddImage';
import { FileInterface } from '../Shared/FileInterface/File.interface';
import LmsFormHeader from '../Shared/LmsFormHeader/LmsFormHeader';
import { addUnit } from '../../services/units';
import { getCourses } from '../../services/courses';
import { Courses } from '../Calender/AddEventForm/AddEventInterface';
// Dynamically import ReactQuill (SSR disabled)
const ReactQuill = dynamic(() => import('react-quill'), {
  ssr: false,
});

const { TextArea } = Input;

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

function AddUnit() {
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState<FileInterface[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<any>();
  const router = useRouter();
  const { query } = router;
  const { courseId } = query;
  const { courseName } = query;
  const parsedId = courseId ? Number(courseId) : null;
  const [extraCourseOptions, setExtraCourseOptions] = useState<any[]>([]);

  const { mutate, isLoading } = useMutation((data: any) => addUnit(data), {
    onSuccess: (res) => {
      message.success(res?.message);
      router.push(`/units/unit?id=${res?.unit?.id}&&name=${res?.unit?.title}`);
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message);
    },
  });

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
        // createdBy: 'USER',
      }),
    {
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
    },
  );
  const getColorByCourse = (input: string): string => {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      hash = input.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % colorPalette.length;
    return colorPalette[index];
  };
  const flattedCourseData = courseData?.pages?.flatMap((page) => page?.courses) || [];
  useEffect(() => {
    if (!parsedId || !flattedCourseData) return;

    const exists = flattedCourseData?.some((c: any) => c?.id === parsedId);
    const alreadyAdded = extraCourseOptions?.some((x) => x?.value === parsedId);

    if (!exists && !alreadyAdded) {
      setExtraCourseOptions([
        {
          key: parsedId,
          label: courseName,
          value: parsedId,
          color: getColorByCourse(String(parsedId)),
        },
      ]);
    }
  }, [parsedId, flattedCourseData]);
  const handleLoadMoreCourses = (event: any) => {
    event.stopPropagation();
    if (hasNextPageCourse) {
      fetchNextPageCourse();
    }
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
  const courseOptions = [
    ...uniqueCourseOptions,

    // ...flattedCourseData.map((item: Courses) => ({
    //   key: item?.id,
    //   label: item?.title,
    //   value: item?.id,
    //   color: getColorByCourse(String(item?.id)),
    // })),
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
    if (!parsedId || courseOptions?.length === 0) return;

    form?.setFieldsValue({
      course: parsedId,
    });
  }, [parsedId, courseOptions, form]);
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
          padding: '4px 12px',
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

  const onFinish = (values: any) => {
    const formData = new FormData();
    const unitImage: any = fileList[0] && fileList[0]?.originFileObj;

    if (unitImage) {
      formData.append('illustration', unitImage);
    }
    if (uploadedFiles && uploadedFiles?.length) {
      uploadedFiles?.forEach((file: File) => {
        formData.append('document', file);
      });
      values.uploadedFiles = uploadedFiles;
    }
    formData.append('title', values?.title);
    formData.append(
      'courseIds',
      JSON.stringify(Array.isArray(values?.course) ? values?.course : [values?.course]),
    );
    formData.append('description', values?.description);
    formData.append('difficulty', values?.difficulty);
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
      className="h-full w-full"
    >
      <Spin spinning={isLoading}>
        <div className="w-full h-full relative overflow-y-hidden">
          <LmsFormHeader title="Unit Information" />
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
                    className="pl-[15px] text-[32px] !font-[600] text-black !border-none !outline-none !ring-0 focus:!border-none focus:!outline-none focus:!ring-0 shadow-none focus:shadow-none resize-none"
                    placeholder="Enter Title"
                  />
                </Form.Item>
              </div>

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

                {/* Select Input */}
                <Form.Item
                  name="course"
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
                    className="!w-full no-border-select"
                    onSelect={(value) => {
                      if (value === 'load_more') {
                        fetchNextPageCourse();
                      }
                    }}
                  />
                </Form.Item>
              </div>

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
                  className="w-full m-0 difficultySelectDropdown"
                  initialValue="EASY"
                >
                  <Select
                    showSearch
                    maxTagCount={1}
                    placeholder="Select Difficulty"
                    optionFilterProp="label"
                    defaultValue="EASY"
                    className="!min-w-[150px]"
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

              {/* Editor and save button */}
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
                  className="flex justify-center items-center text-[18px] font-[500] !text-white !bg-primary_color hover:!bg-primary_color py-[20px] rounded-[21px] px-[20px]"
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

export default AddUnit;
