/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/prop-types */
/* eslint-disable no-bitwise */
/* eslint-disable no-plusplus */
import {
 Button, Checkbox, Form, Image, Input, message, Select, Spin, Upload,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useInfiniteQuery, useMutation, useQueryClient } from 'react-query';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import { CloseOutlined, DeleteOutlined } from '@ant-design/icons';
import LmsFormHeader from '../../Shared/LmsFormHeader/LmsFormHeader';
import { addLesson } from '../../../services/lesson';
// import LessonInformation from './LessonInformation';
import AddImage from '../../Shared/AddImage/AddImage';
import { FileInterface } from '../../Shared/FileInterface/File.interface';
import { getUnits } from '../../../services/units';
import { getQuizzes } from '../../../services/quiz';
import AddDocument from '../../Shared/AddDocument/AddDocument';
import StudentNotes from './StudentNotes';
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

function AddLesson() {
  const [form] = Form.useForm();
  const router = useRouter();
  const { query } = router;
  const { id } = query;
  const parsedId = id ? Number(id) : null;
  const queryClient = useQueryClient();
  // const [editorData, setEditorData] = useState<string>('');
  // const [teachersNotes, setTeachersNotes] = useState<string>('');
  const [fileList, setFileList] = useState<FileInterface[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<any>();
  const [studentNotesFiles, setStudentNotesFiles] = useState<any>();
  const [videoFileList, setVideoFileList] = useState<any[]>([]);
  const [selectedUnits, setSelectedUnits] = useState<number[]>([]);
  const [usePdfSlides, setUsePdfSlides] = useState<boolean>(false);
  const [pdfFileList, setPdfFileList] = useState<any[]>([]);
  const { mutate, isLoading } = useMutation((data: any) => addLesson(data), {
    onSuccess: (res) => {
      message.success(res?.message);
      queryClient.invalidateQueries({ queryKey: ['get-all-lessons'] });
      const lessonId = res?.lesson?.id;
      const lessonName = res?.lesson?.title;
      router.push(`/lessons/general-info?id=${lessonId}&name=${encodeURIComponent(lessonName)}`);
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message);
    },
  });

  const getColorByCourse = (input: string): string => {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      hash = input.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % colorPalette.length;
    return colorPalette[index];
  };

  const {
    data: unitData,
    isLoading: unitLoading,
    fetchNextPage: fetchNextPageSubject,
    hasNextPage: hasNextPageSubject,
  } = useInfiniteQuery(
    ['lesson-units'],
    ({ pageParam = 0 }) => getUnits({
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

  const flattedSubjectData = unitData?.pages?.flatMap((page) => page?.data) || [];

  const handleLoadMoreSubjects = (event: any) => {
    event.stopPropagation();
    if (hasNextPageSubject) {
      fetchNextPageSubject();
    }
  };

  const subjectOptions = [
    ...flattedSubjectData.map((item: any) => ({
      key: item?.id,
      label: item?.title,
      value: item?.id,
      color: getColorByCourse(String(item?.id)),
    })),
    ...(hasNextPageSubject
      ? [
          {
            label: (
              <div className="flex justify-start items-start w-full">
                <Button type="link" onClick={handleLoadMoreSubjects} className="w-full">
                  {unitLoading ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            ),
            value: 'load_more',
          },
        ]
      : []),
  ];

  const subjectMap = Object.fromEntries(subjectOptions.map((opt) => [opt.value, opt]));

  const subjectTagRender = (props: any) => {
    const {
 label, value, closable, onClose,
} = props;
    const course: any = subjectMap[value as string];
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

  const {
    data: quizData,
    fetchNextPage,
    hasNextPage,
  } = useInfiniteQuery(
    ['get-all-quizzes-lesson', selectedUnits],
    ({ pageParam = 0 }) => getQuizzes({
        skip: pageParam,
        take: 10,
        unitIds: selectedUnits,
      }),
    {
      keepPreviousData: true,
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
      onError: (err: any) => {
        message.error(err?.response?.data?.message || 'Failed to fetch quizzes');
      },
      enabled: selectedUnits?.length > 0,
    },
  );

  const flattenedQuizData = quizData?.pages?.flatMap((page) => page?.quizzes) || [];

  const handleLoadMore = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (hasNextPage) {
      fetchNextPage();
    }
  };

  const quizOptions = [
    ...flattenedQuizData.map((quiz: any) => ({
      label: quiz?.title,
      value: quiz?.id,
      color: getColorByCourse(String(quiz?.id)),
    })),
    ...(hasNextPage
      ? [
          {
            label: (
              <div className="flex justify-start items-start w-full">
                <Button type="link" onClick={handleLoadMore} className="w-full">
                  {isLoading ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            ),
            value: 'load_more',
          },
        ]
      : []),
  ];

  const quizMap = Object.fromEntries(quizOptions.map((opt) => [opt.value, opt]));

  const quizTagRender = (props: any) => {
    const {
 label, value, closable, onClose,
} = props;
    const course: any = quizMap[value as string];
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
    let slideDeckUrl = '';

    if (fileList.length === 0) {
      return message.error('Please upload illustration');
    }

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
    formData.append('title', values?.title);
    // formData.append('unitIds', JSON.stringify(values?.unitIds));
    formData.append(
      'unitIds',
      JSON.stringify(Array.isArray(values?.unitIds) ? values?.unitIds : [values?.unitIds]),
    );
    formData.append('difficulty', values?.difficulty);
    formData.append('timeDuration', values?.timeDuration);
    // Add slide deck based on type
    if (usePdfSlides) {
      formData.append('slides', pdfFileList[0].originFileObj as unknown as File);
    } else {
      formData.append('slideDeck', slideDeckUrl);
    }
    formData.append('noOfSlides', values?.noOfSlides);
    formData.append('illustration', fileList[0].originFileObj as unknown as File);

    if (values?.preRequisitesLesson) {
      formData.append('PreReqLessonId', values?.preRequisitesLesson);
    }

    studentNotesFiles?.forEach((file: any) => {
      if (file) {
        formData.append('studentNotes', file);
      }
    });

    if (uploadedFiles && uploadedFiles?.length) {
      uploadedFiles.forEach((file: File) => {
        formData.append('document', file);
      });
      values.uploadedFiles = uploadedFiles;
    }

    formData.append('description', values?.description);
    // formData.append('detail', editorData);
    if (values?.teacherNotes) {
      formData.append('teacherNotes', values?.teacherNotes);
    }
    if (values?.quizes) {
      // formData.append('quizIds', JSON.stringify(values?.quizes));
      formData.append(
        'quizIds',
        JSON.stringify(Array.isArray(values?.quizes) ? values?.quizes : [values?.quizes]),
      );
    }

    if (values?.lessonVideo?.[0]?.originFileObj) {
      formData.append('lessonVideo', values?.lessonVideo[0]?.originFileObj);
    }

    mutate(formData);
    return null;
  };

  useEffect(() => {
    if (!parsedId || subjectOptions?.length === 0) return;

    form?.setFieldsValue({
      unitIds: parsedId,
    });
  }, [parsedId, subjectOptions, form]);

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
            <LmsFormHeader title="Lesson Information" />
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

                <div className="px-3 mb-3 w-full flex justify-between items-center gap-4">
                  {/* Icon + Label */}
                  <div className="flex items-center w-[197px] tablet:w-[145px] shrink-0 pt-1">
                    <Image
                      alt=""
                      src="/assets/icons/unit_type.svg"
                      loading="lazy"
                      width={30}
                      height={30}
                      preview={false}
                    />
                    <div className="text-[12px] font-medium">Unit</div>
                  </div>

                  {/* Select Input */}
                  <Form.Item
                    name="unitIds"
                    className="m-0 !w-full"
                    rules={[
                      {
                        required: true,
                        message: 'Select your units!',
                      },
                    ]}
                  >
                    <Select
                      showSearch
                      mode="multiple"
                      maxTagCount="responsive"
                      tagRender={subjectTagRender}
                      placeholder="Exp. Beginner Qaida"
                      optionFilterProp="label"
                      className="!w-full no-border-select"
                      options={subjectOptions}
                      onChange={(values) => {
                        setSelectedUnits(values || []);
                        // Clear quiz selection if units are deselected
                        if (!values || values.length === 0) {
                          form.setFieldsValue({ quizes: undefined });
                        }
                      }}
                      onSelect={(value) => {
                        if (value === 'load_more') {
                          fetchNextPageSubject();
                        }
                      }}
                    />
                  </Form.Item>
                </div>

                <div className="px-3 mb-5 w-full max-w-[400px] flex justify-between items-center gap-4">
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
                    <div className="text-[12px] font-medium">Time</div>
                  </div>

                  {/* Time Input */}
                  <Form.Item
                    name="timeDuration"
                    className="m-0 w-full"
                    rules={[{ required: true, message: 'Please enter time!' }]}
                  >
                    <Input
                      type="text"
                      className="max-h-[30px] text-[14px] font-[500] text-black !border-none !outline-none !ring-0 focus:!border-none focus:!outline-none focus:!ring-0 shadow-none focus:shadow-none !pl-1"
                      placeholder="2 - 3 Hours"
                    />
                  </Form.Item>
                </div>

                <div className="px-3 mb-3 w-full max-w-[400px] flex justify-between items-center gap-4">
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
                    <div className="text-[12px] font-medium">Difficulty</div>
                  </div>

                  {/* Difficulty Dropdown */}
                  <Form.Item name="difficulty" initialValue="EASY" className="w-full m-0">
                    <Select
                      showSearch
                      placeholder="Select Difficulty"
                      optionFilterProp="label"
                      className="w-full difficultySelectDropdown min-w-[150px]"
                      defaultValue="EASY"
                      options={[
                        { value: 'EASY', label: 'Easy' },
                        { value: 'MEDIUM', label: 'Medium' },
                        { value: 'HARD', label: 'Hard' },
                        { value: 'EXPERT', label: 'Expert' },
                      ]}
                    />
                  </Form.Item>
                </div>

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
                          <div className="flex items-center justify-between">
                            <p className="cursor-pointer flex items-center text-[14px] font-medium">
                              <span className="inline-block max-w-[200px] tablet:max-w-[100px] truncate">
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
                  </div>
                ) : (
                  <div className="px-3 mb-5 w-full max-w-[400px] flex justify-between items-center gap-4">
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

                <div className="px-3 mb-5 w-full max-w-[400px] flex justify-between items-center gap-4">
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

                <div className="px-3 mb-5 w-full max-w-[400px] flex justify-between items-center gap-4">
                  <div className="flex items-center w-[450px] tablet:w-[260px]">
                    <Image
                      alt=""
                      src="/assets/icons/quiz_type.svg"
                      loading="lazy"
                      width={30}
                      height={30}
                      preview={false}
                    />
                    <div className="text-[12px] font-medium">Quiz</div>
                  </div>

                  <Form.Item name="quizes" className="w-full m-0">
                    <Select
                      showSearch
                      mode="multiple"
                      tagRender={quizTagRender}
                      placeholder="Select quiz"
                      optionFilterProp="label"
                      className="!w-full no-border-select"
                      options={quizOptions}
                      onSelect={(value) => {
                        if (value === 'load_more') {
                          fetchNextPage();
                        }
                      }}
                      disabled={selectedUnits.length === 0}
                    />
                  </Form.Item>
                </div>

                <StudentNotes
                  uploadedFiles={studentNotesFiles}
                  setUploadedFiles={setStudentNotesFiles}
                />

                <div className="px-3 mb-5 w-full max-w-[400px] flex justify-between items-center gap-4">
                  <div className="flex items-center w-[200px] tablet:w-[150px] shrink-0">
                    <Image
                      alt="lesson video"
                      src="/assets/icons/lesson_video.svg"
                      loading="lazy"
                      width={30}
                      height={30}
                      preview={false}
                    />
                    <div className="text-[12px] font-medium">Lesson Video</div>
                  </div>

                  <div className="min-w-0 w-full">
                    <Form.Item
                      name="lessonVideo"
                      className="w-full h-full m-0"
                      valuePropName="file"
                      getValueFromEvent={(e) => (Array.isArray(e) ? e : e?.fileList)}
                    >
                      <Upload
                        name="file"
                        accept="video/*"
                        maxCount={1}
                        beforeUpload={() => false} // Prevent auto upload
                        showUploadList={false} // We're manually showing list
                        onChange={(e) => setVideoFileList(e?.fileList)}
                      >
                        {videoFileList?.length > 0 ? (
                          <div className="flex items-center justify-between">
                            <p className="cursor-pointer flex items-center text-[14px] font-medium">
                              {videoFileList.length}
                              {' '}
                              <span className="ml-1">Video</span>
                              <span className="inline-block max-w-[150px] truncate pl-1">
                                (
                                {videoFileList[0]?.name}
                                )
                              </span>
                            </p>
                            <Button
                              icon={<DeleteOutlined />}
                              type="text"
                              onClick={(e) => {
                              e.stopPropagation(); // Prevent re-opening upload dialog
                              setVideoFileList([]);
                              form.setFieldsValue({ lessonVideo: undefined });
                            }}
                            />
                          </div>
                      ) : (
                        <p className="cursor-pointer text-[14px] font-medium">Click to upload</p>
                      )}
                      </Upload>
                    </Form.Item>
                  </div>
                </div>

                <AddDocument uploadedFiles={uploadedFiles} setUploadedFiles={setUploadedFiles} />

                {/* Save button and react quill editor */}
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
          </div>
        </Spin>
      </Form>
    </Spin>
  );
}

export default AddLesson;
