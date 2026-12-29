/* eslint-disable react/prop-types */
/* eslint-disable no-nested-ternary */
/* eslint-disable no-bitwise */
/* eslint-disable no-plusplus */
import {
 Button, Checkbox, Form, Image, Input, message, Select, Spin, Upload,
} from 'antd';
import React, { useEffect, useState } from 'react';
import { useInfiniteQuery, useMutation, useQuery } from 'react-query';
import { useRouter } from 'next/router';
import dynamic from 'next/dynamic';
import { CloseOutlined } from '@ant-design/icons';
import LmsFormHeader from '../../Shared/LmsFormHeader/LmsFormHeader';
import { getLesson, updateLesson, updateLessonDoc } from '../../../services/lesson';
import { queryClient } from '../../../pages/_app';
import { newImageAdd, updateCourseIllustration } from '../../../services/courses';
import { deleteFile, getUnits } from '../../../services/units';
import { getQuizzes } from '../../../services/quiz';
import StudentNotes from '../AddLesson/StudentNotes';
import AddDocument from '../../Shared/AddDocument/AddDocument';
import ChangeImage from '../../Shared/ChangeImage/ChangeImage';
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

function EditLesson() {
  const router = useRouter();
  const { returnUrl } = router.query;
  const { id } = router.query;
  const [form] = Form.useForm();
  const [illustration, setIllustration] = useState<any>();
  const [videoFileList, setVideoFileList] = useState<any[]>([]);
  const [fileList, setFileList] = useState<any[]>([]); // Add fileList state
  const [studentNotesFiles, setStudentNotesFiles] = useState<any>();
  const [existingStudentNotes, setExistingStudentNotes] = useState<any[]>([]);
  const [docFiles, setDocFiles] = useState<any>();
  const [existingDocs, setExistingDocs] = useState<any[]>([]);
  const [usePdfSlides, setUsePdfSlides] = useState<boolean>(false);
  const [pdfFileList, setPdfFileList] = useState<any[]>([]);
  const [existingPdfSlide, setExistingPdfSlide] = useState<any>(null);

  const {
    data: lessonData,
    isLoading,
    refetch,
  } = useQuery(['get-lesson-by-id', id], () => getLesson({ id: Number(id) }), {
    onSuccess: (res: any) => {
      setIllustration(res?.data?.Illustration);
      if (res?.data?.StudentNotes) {
        setExistingStudentNotes(res.data.StudentNotes);
      }
      if (res?.data?.StudentNotes) {
        setExistingDocs(res?.data?.Document);
      }
      if (res?.data?.LessonVideo) {
        setVideoFileList([res?.data?.LessonVideo]);
      }
      if (res?.data?.Slides) {
        setExistingPdfSlide(res?.data?.Slides);
        setUsePdfSlides(true);
      }
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message);
    },
    enabled: !!id,
    refetchOnWindowFocus: false,
    cacheTime: 0,
    staleTime: 0,
    refetchOnMount: true,
  });

  // Mutation for uploading video
  const { mutate: addDoc, isLoading: uploadingDoc } = useMutation(
    (data: any) => updateLessonDoc({ id: Number(id), data }),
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
  const { mutate, isLoading: mutateLoading } = useMutation(
    (data: any) => updateLesson({ id: Number(id), data }),
    {
      onSuccess: (res) => {
        message.success(res?.message);
        queryClient.invalidateQueries(['get-all-lessons']);
        const lessonId = id;
        const lessonName = form.getFieldValue('title');
        if (returnUrl) {
          router.push(returnUrl as string);
        } else {
          router.push(
            `/lessons/general-info?id=${lessonId}&name=${encodeURIComponent(lessonName)}`,
          );
        }
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
    },
  );

  const {
    data: unitData,
    isLoading: unitLoading,
    fetchNextPage: fetchNextPageSubject,
    hasNextPage: hasNextPageSubject,
  } = useInfiniteQuery(
    ['unit-options'],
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

  const getColorByCourse = (input: string): string => {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      hash = input.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % colorPalette.length;
    return colorPalette[index];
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
    ['get-quiz-options'],
    ({ pageParam = 0 }) => getQuizzes({
        skip: pageParam,
        take: 10,
      }),
    {
      keepPreviousData: true,
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
      onError: (err: any) => {
        message.error(err?.response?.data?.message || 'Failed to fetch quizzes');
      },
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
    const slideDeckValue = values?.slideDeck || '';
    const srcMatch = slideDeckValue?.match(/<iframe[^>]*src=["']([^"']+)["'][^>]*>/);
    const slideDeckUrl = srcMatch ? srcMatch[1] : slideDeckValue;

    const unitIds = values?.unitIds?.map((unit: any) => unit?.value || unit);

    mutate({
      title: values?.title,
      unitIds,
      timeDuration: values?.timeDuration,
      ...(!usePdfSlides && { slideDeck: slideDeckUrl }),
      PreReqLessonId: values?.preRequisitesLesson,
      description: values?.description,
      difficulty: values?.difficulty,
      // detail: editorData,
      quizIds: values?.quizes,
      teacherNotes: values?.teacherNotes,
      lessonVideo: values?.lessonVideo,
      noOfSlides: values?.noOfSlides,
    });
  };
  // Handle video file upload
  const handleVideoUpload = (file: any) => {
    const formData = new FormData();
    // Make sure we're appending the actual file, not the file object wrapper
    formData.append('lessonVideo', file.originFileObj || file);

    // Trigger the video upload mutation
    addDoc(formData);

    return false; // Prevent default upload behavior
  };

  // Handle video file change
  const handleVideoChange = (info: any) => {
    const { fileList: newFileList } = info;
    setVideoFileList(newFileList);

    // If a new file is added, upload it
    if (newFileList.length > 0 && newFileList[0].originFileObj) {
      handleVideoUpload(newFileList[0].originFileObj);
    }
  };

  const { mutate: uploadPhoto } = useMutation(
    (formData: any) => (lessonData?.data?.Illustration?.id
        ? updateCourseIllustration(lessonData?.data?.Illustration?.id, formData)
        : newImageAdd({ lessonId: lessonData?.data?.id, formData })),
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
    if (lessonData?.data) {
      form.setFieldsValue({
        title: lessonData?.data?.title,
        unitIds: lessonData?.data?.Unit?.map((unit: any) => unit?.id),
        quizes: lessonData?.data?.Quiz?.map((quiz: any) => quiz?.id),
        timeDuration: lessonData?.data?.timeDuration,
        difficulty: lessonData?.data?.difficulty,
        slideDeck: lessonData?.data?.slideDeck,
        noOfSlides: lessonData?.data?.noOfSlides,
        description: lessonData?.data?.description,
        teacherNotes: lessonData?.data?.teacherNotes,
      });
      if (lessonData?.data?.LessonVideo) {
        setVideoFileList([lessonData?.data?.LessonVideo]);
      }
      if (lessonData?.data?.Slides) {
        setExistingPdfSlide(lessonData?.data?.Slides);
        setUsePdfSlides(true);
      }
      setIllustration(lessonData?.data?.Illustration);
    }
  }, [lessonData, form]);

  // Mutation for deleting video files
  const { mutate: onDeleteExistingFile, isLoading: isDeleting } = useMutation(
    (fileId: number) => deleteFile({ fileId }),
    {
      onSuccess: (res) => {
        message.success(res?.message);
        // Remove from existing files
        setVideoFileList([]);
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message || 'Failed to delete file');
      },
    },
  );

  const handleRemoveVideo = (videoId: number) => {
    onDeleteExistingFile(videoId);
  };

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
    <Spin spinning={isLoading}>
      <Form
        layout="vertical"
        onFinish={onFinish}
        autoComplete="new-password"
        form={form}
        disabled={isLoading || mutateLoading}
        name="validateOnly"
        className="flex flex-col justify-center items-center w-full"
      >
        <Spin spinning={mutateLoading}>
          <div className="w-full h-full relative overflow-y-hidden">
            <LmsFormHeader title="Lesson Information" />
            <div className="w-full h-[calc(100vh-220px)] overflow-y-auto bg-white border rounded-br-[20px] rounded-bl-[20px]">
              <div>
                {illustration?.url && (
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
                )}
              </div>

              <div className="px-[58px] py-[20px] mobile:px-[20px]">
                <div className="py-[20px]">
                  <Form.Item name="title" className="w-full input h-full">
                    <TextArea
                      autoSize={{ minRows: 1 }}
                      className="pl-[15px] text-[32px] !font-[600] text-black !border-none !outline-none !ring-0 focus:!border-none focus:!outline-none focus:!ring-0 shadow-none focus:shadow-none resize-none"
                      placeholder="Enter Title"
                    />
                  </Form.Item>
                </div>

                <div className="px-3 mb-5 w-full flex items-center gap-4">
                  <div className="flex items-center w-[235px]">
                    <Image
                      alt="unit"
                      src="/assets/icons/unit_type.svg"
                      loading="lazy"
                      width={30}
                      height={30}
                      preview={false}
                    />
                    <div className="text-[12px] font-medium">Unit</div>
                  </div>

                  <Form.Item
                    name="unitIds"
                    className="w-full m-0"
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
                      tagRender={subjectTagRender}
                      placeholder="Exp. Beginner Qaida"
                      optionFilterProp="label"
                      className="!w-full no-border-select"
                      options={subjectOptions}
                      onSelect={(value) => {
                        if (value === 'load_more') {
                          fetchNextPageSubject();
                        }
                      }}
                    />
                  </Form.Item>
                </div>

                <div className="px-3 mb-5 w-full max-w-[400px] flex justify-between items-center gap-4">
                  <div className="flex items-center w-[450px] tablet:w-[260px]">
                    <Image
                      alt="time"
                      src="/assets/icons/time_type.svg"
                      loading="lazy"
                      width={30}
                      height={30}
                      preview={false}
                    />
                    <div className="text-[12px] font-medium">Time</div>
                  </div>

                  <Form.Item
                    name="timeDuration"
                    className="w-full h-full m-0"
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
                  <div className="flex items-center w-[450px] tablet:w-[260px]">
                    <Image
                      alt="difficulty"
                      src="/assets/icons/difficult.svg"
                      loading="lazy"
                      width={30}
                      height={30}
                      preview={false}
                    />
                    <div className="text-[12px] font-medium">Difficulty</div>
                  </div>

                  <Form.Item name="difficulty" className="w-full m-0">
                    <Select
                      showSearch
                      placeholder="Select Difficulty"
                      optionFilterProp="label"
                      className="min-w-[150px] h-full difficultySelectDropdown"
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
                  <div className="px-3 mb-5 w-full max-w-[400px] flex justify-between items-center gap-4">
                    <div className="flex items-center w-[450px] tablet:w-[260px]">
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
                  <div className="px-3 mb-5 w-full max-w-[400px] flex justify-between items-center gap-4">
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
                      className="max-h-[30px] text-[14px] font-medium text-black
        !border-none !outline-none !ring-0
        focus:!border-none focus:!outline-none focus:!ring-0
        shadow-none focus:shadow-none !pl-1"
                      placeholder="4"
                    />
                  </Form.Item>
                </div>

                <div className="px-3 mb-5 w-full max-w-[400px] flex justify-between items-center gap-4">
                  <div className="flex items-center w-[450px] tablet:w-[260px]">
                    <Image
                      alt="quiz"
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
                      className="!w-full no-border-select"
                      placeholder="Select quiz"
                      optionFilterProp="label"
                      options={quizOptions}
                      onSelect={(value) => {
                        if (value === 'load_more') {
                          fetchNextPage();
                        }
                      }}
                    />
                  </Form.Item>
                </div>

                <StudentNotes
                  uploadedFiles={studentNotesFiles}
                  setUploadedFiles={setStudentNotesFiles}
                  existingFiles={existingStudentNotes}
                  setExistingStudentNotes={setExistingStudentNotes}
                  refetch={refetch}
                  isEdit
                />

                <div className="px-3 mb-5 w-full max-w-[400px] flex justify-between items-center gap-4">
                  <div className="flex items-center w-[450px] tablet:w-[260px]">
                    <Image
                      alt=""
                      src="/assets/icons/lesson_video.svg"
                      loading="lazy"
                      width={30}
                      height={30}
                      preview={false}
                    />

                    <div className="text-[12px]">Lesson Video</div>
                  </div>
                  <Form.Item
                    name="lessonVideo"
                    className="w-full h-full"
                    valuePropName="file"
                    getValueFromEvent={(e) => (Array.isArray(e) ? e : e?.fileList)}
                  >
                    <Upload
                      name="file"
                      accept="video/*"
                      maxCount={1}
                      beforeUpload={() => false}
                      showUploadList={false}
                      onChange={handleVideoChange}
                      fileList={videoFileList}
                    >
                      {videoFileList?.length > 0 ? (
                          uploadingDoc ? (
                            <p>Uploading...</p>
                          ) : (
                            <div className="cursor-pointer flex items-center justify-between w-full max-w-sm rounded py-1">
                              <div className="flex items-center">
                                <span className="truncate max-w-[150px]">
                                  {videoFileList[0]?.name
                                    ?.split('/')
                                    .pop()
                                    ?.replace(/^[^-]+-/, '')
                                    || videoFileList[0]?.url
                                      ?.split('/')
                                      .pop()
                                      ?.replace(/^[^-]+-/, '')}
                                </span>
                              </div>
                              <CloseOutlined
                                className="text-red-500 hover:text-red-700 ml-2"
                                disabled={isDeleting}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleRemoveVideo(videoFileList[0]?.id);
                                }}
                              />
                            </div>
                          )
                        ) : (
                          <p className="cursor-pointer">Click to upload</p>
                        )}
                    </Upload>
                  </Form.Item>
                </div>

                <AddDocument
                  uploadedFiles={docFiles}
                  setUploadedFiles={setDocFiles}
                  setExistingDocs={setExistingDocs}
                  existingDocs={existingDocs}
                  refetch={refetch}
                  isEdit
                />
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
                    className="flex justify-center items-center text-[18px] font-[500] !text-white !bg-primary_color hover:!bg-primary_color py-[20px] rounded-[21px] px-[20px] "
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

export default EditLesson;
