/* eslint-disable no-unsafe-optional-chaining */
/* eslint-disable max-len */
/* eslint-disable react/prop-types */
/* eslint-disable no-bitwise */
/* eslint-disable no-plusplus */
import React, { useEffect, useState } from 'react';
import {
 Button, Input, Select, Form, message, Image, Spin,
} from 'antd';
import { PlusOutlined, MinusCircleOutlined, CloseOutlined } from '@ant-design/icons';
import { useRouter } from 'next/router';
import { useInfiniteQuery, useMutation, useQuery } from 'react-query';
import TextQuestion from './TextQuestion';
import ImagesQuestion from './ImagesQuestion';
import TextQuizImgUploader from './TextQuizImgUploader';
import { addQuestion, getQuizById, updateQuiz } from '../../../services/quiz';
import ChangeImage from '../../Shared/ChangeImage/ChangeImage';
import { FileInterface } from '../../Shared/FileInterface/File.interface';
import { newImageAdd, updateCourseIllustration } from '../../../services/courses';
import { getUnits } from '../../../services/units';
import { getLessons } from '../../../services/lesson';
import useDebounce from '../../../utils/debounce';
import QuizViewCard from '../../ViewQuiz/QuizViewCard';

const { TextArea } = Input;

const colorPalette = [
  '#aff4c6', // Purple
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

export default function UpdateQuizForm() {
  const router = useRouter();
  const { id } = router.query;
  const { returnUrl } = router.query;
  const [form] = Form.useForm();
  const [currentQues, setCurrentQues] = useState<number>(0);
  const [lastSelectedType, setLastSelectedType] = useState('MCQ'); // Track the last selected type
  const [fileList, setFileList] = useState<FileInterface[]>([]);
  const [quizType, setQuizType] = useState<string>('MCQS');
  const [selectedUnit, setSelectedUnit] = useState<[]>(); // Track the last selected type
  const [searchLessonString, setSearchLessonString] = useState<string | null>('');
  const [questionsResetKey, setQuestionsResetKey] = useState<number>(0);

  const debouncedSearchLessonTerm = useDebounce(searchLessonString, 300);
  const {
    data: quizData,
    isLoading: quizDataLoading,
    refetch,
  } = useQuery(['get-quiz-by-id', id], () => getQuizById(Number(id)), {
    enabled: !!id,
    onSuccess: (res) => {
      setQuizType(res?.data?.type);
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message);
    },
  });
  const { mutate, isLoading } = useMutation((data: any) => addQuestion(data), {
    onSuccess: (res: any) => {
      message.success(res?.message);
      setCurrentQues(currentQues + 1);
      form.resetFields();
      setCurrentQues(0); // Reset to 0 since we're starting fresh

      refetch();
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

  const { mutate: updateQuizMutate, isLoading: updateQuizLoading } = useMutation(
    (data: any) => updateQuiz({ id, data }),
    {
      onSuccess: (res: any) => {
        message.success(res?.message);
        refetch();
        const quizTitle = form.getFieldValue('title');
        if (returnUrl) {
          router.push(returnUrl as string);
        } else {
          router.push(`/quizzes/quiz-detail?id=${id}&title=${encodeURIComponent(quizTitle)}`);
        }
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
    },
  );

  const { mutate: uploadPhoto } = useMutation(
    (formData: any) => (quizData?.data?.Image?.id
        ? updateCourseIllustration(quizData?.data?.Image?.id, formData)
        : newImageAdd({ quizId: quizData?.data?.id, formData })),
    {
      onSuccess: (res: any) => {
        message.success(res?.message);
        refetch();
        setFileList([]);
      },
      onError: (error: any) => {
        message.error(error?.response?.data?.message);
      },
    },
  );

  const {
    data: lessonData,
    isLoading: lessonLoading,
    fetchNextPage: fetchNextPageLesson,
    hasNextPage: hasNextPageLesson,
  } = useInfiniteQuery(
    ['quiz-header-lesson', selectedUnit],
    ({ pageParam = 0 }) => getLessons({
        skip: pageParam,
        take: 10,
        search: debouncedSearchLessonTerm,
        unitIds: selectedUnit,
      }),

    {
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
      enabled: !!selectedUnit?.length,
    },
  );

  const flattedLessonData = lessonData?.pages?.flatMap((page) => page?.data) || [];

  const handleLoadMoreLessons = (event: any) => {
    event.stopPropagation();
    if (hasNextPageLesson) {
      fetchNextPageLesson();
    }
  };

  const allLessons = [
    ...flattedLessonData.map((item: any) => ({
      key: item?.id,
      label: item?.title,
      value: item?.id,
      color: getColorByCourse(String(item?.id)),
    })),
    ...(hasNextPageLesson
      ? [
          {
            label: (
              <div className="flex justify-start items-start w-full">
                <Button type="link" onClick={handleLoadMoreLessons} className="w-full">
                  {lessonLoading ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            ),
            value: 'load_more',
          },
        ]
      : []),
  ];

  const lessonMap = Object?.fromEntries(allLessons?.map((opt) => [opt?.value, opt]));

  const lessonTagRender = (props: any) => {
    const {
 label, value, closable, onClose,
} = props;
    const course: any = lessonMap[value as string];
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
    data: unitData,
    isLoading: unitLoading,
    fetchNextPage: fetchNextPageUnit,
    hasNextPage: hasNextPageUnit,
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

  const flattedUnitData = unitData?.pages?.flatMap((page) => page?.data) || [];

  const handleLoadMoreUnit = (event: any) => {
    event.stopPropagation();
    if (hasNextPageUnit) {
      fetchNextPageUnit();
    }
  };

  const unitOptions = [
    ...flattedUnitData.map((item: any) => ({
      key: item?.id,
      label: item?.title,
      value: item?.id,
      color: getColorByCourse(String(item?.id)),
    })),
    ...(hasNextPageUnit
      ? [
          {
            label: (
              <div className="flex justify-start items-start w-full">
                <Button type="link" onClick={handleLoadMoreUnit} className="w-full">
                  {unitLoading ? 'Loading...' : 'Load More'}
                </Button>
              </div>
            ),
            value: 'load_more',
          },
        ]
      : []),
  ];

  const subjectMap = Object?.fromEntries(unitOptions?.map((opt) => [opt?.value, opt]));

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

  const updateQuizData = () => {
    const quizTitle = form.getFieldValue('title');
    const description = form.getFieldValue('description');
    const type = form.getFieldValue('type');
    const unitIds = form.getFieldValue('unitIds');
    const lessonIds = form.getFieldValue('lessonIds');
    const duration = form.getFieldValue('timeDuration');
    const difficulty = form.getFieldValue('difficulty');

    const data = {
      quizTitle,
      quizType: type,
      description,
      unitIds: JSON.stringify(unitIds),
      lessonIds: JSON.stringify(lessonIds),
      duration,
      difficulty,
    };
    updateQuizMutate(data);
  };

  const onFinish = (values: any) => {
    const formData = new FormData();
    formData.append('marks', values?.questions[currentQues]?.marks);
    formData.append(
      'questionType',
      values?.questions[currentQues]?.type === 'Images'
        ? 'MCQ'
        : values?.questions[currentQues]?.type,
    );
    formData.append('questionTitle', values?.questions[currentQues]?.question);
    if (values?.questions[currentQues]?.questionImage) {
      formData.append('questionImage', values?.questions[currentQues]?.questionImage);
    }
    if (values?.questions[currentQues]?.type === 'MCQ') {
      const numberToWord = (num: number) => {
        const words = ['One', 'Two', 'Three'];
        return words[num - 1] || num; // Fallback to number if out of range
      };

      let optionIndex = 0; // Track index for incorrect options

      values?.questions[currentQues]?.options?.forEach(
        (option: { value: string; correct: boolean }, index: any) => {
          if (option.correct) {
            formData.append('correctOption', option?.value);
            formData.append('correctOptionSeq', index + 1);
          } else if (optionIndex < 3) {
            // Only store up to 3 incorrect options
            formData.append(`option${numberToWord(optionIndex + 1)}`, option.value);
            formData.append(`option${numberToWord(optionIndex + 1)}Seq`, index + 1);
            optionIndex += 1;
          }
        },
      );
    }
    if (values?.questions[currentQues]?.type === 'Images') {
      const numberToWord = (num: number) => {
        const words = ['One', 'Two', 'Three'];
        return words[num - 1] || num;
      };

      let optionIndex = 0;

      values?.questions[currentQues]?.options?.forEach(
        (option: { value: string; correct: boolean }, index: any) => {
          if (option?.correct) {
            formData.append('correctOptionImg', option?.value);
            formData.append('correctOptionSeq', index + 1);
          } else if (optionIndex < 3) {
            formData.append(`option${numberToWord(optionIndex + 1)}Img`, option?.value);
            formData.append(`option${numberToWord(optionIndex + 1)}Seq`, index + 1);
            optionIndex += 1;
          }
        },
      );
    }
    mutate({ id, data: formData });
  };

  const handleTypeChange = (value: any, index: number) => {
    const questions = form.getFieldValue('questions');

    // Keep existing fields related to the question type
    const currentQuestion = questions[index] || {};

    const newQuestion = {
      type: value,
      marks: currentQuestion?.marks || '',
      questionImage: currentQuestion?.questionImage || '',
      question: currentQuestion?.question || '',
    };

    questions[index] = newQuestion;
    form.setFieldsValue({ questions });
    setLastSelectedType(value);
  };

  const onChange = (value: any) => {
    setSelectedUnit(value);
  };

  const handleCancelQuestion = () => {
    form.setFieldsValue({ questions: [{ type: lastSelectedType }] });
    setCurrentQues(0);
    setQuestionsResetKey((prev) => prev + 1);
  };

  useEffect(() => {
    form.setFieldsValue({ questions: [{}] });
  }, [form]);

  useEffect(() => {
    const unitIds = quizData?.data?.Unit?.map((un: any) => un?.id);
    setSelectedUnit(unitIds);
  }, [quizData?.data?.Unit]);

  // Add this effect to handle quiz type changes (for both AddQuizForm and UpdateQuizForm)
  useEffect(() => {
    const questions = form.getFieldValue('questions') || [];

    if (quizType === 'SHORT_QUESTION') {
      // Set all questions to SHORT_QUESTION type
      const updatedQuestions = questions?.map((q: any) => ({
        ...q,
        type: 'SHORT_QUESTION',
      }));
      form.setFieldsValue({ questions: updatedQuestions });
      setLastSelectedType('SHORT_QUESTION');
    } else if (quizType === 'MCQS') {
      // Set all questions to MCQ type
      const updatedQuestions = questions?.map((q: any) => ({
        ...q,
        type: 'MCQ',
      }));
      form.setFieldsValue({ questions: updatedQuestions });
      setLastSelectedType('MCQ');
    } else if (quizType === 'HYBRID') {
      // For hybrid, keep existing types or default to MCQ
      const updatedQuestions = questions?.map((q: any) => ({
        ...q,
        type: q.type || 'MCQ',
      }));
      form.setFieldsValue({ questions: updatedQuestions });
    }
  }, [quizType, form]);

  // For UpdateQuizForm: Initialize quizType and lastSelectedType from fetched data
  useEffect(() => {
    if (quizData?.data?.type) {
      setQuizType(quizData.data.type);

      // Set initial lastSelectedType based on quiz type
      if (quizData.data.type === 'SHORT_QUESTION') {
        setLastSelectedType('SHORT_QUESTION');
      } else if (quizData.data.type === 'MCQS') {
        setLastSelectedType('MCQ');
      } else {
        setLastSelectedType('MCQ'); // Default for HYBRID
      }
    }
  }, [quizData?.data?.type]);

  return (
    <Form
      form={form}
      onFinish={onFinish}
      disabled={isLoading || quizDataLoading || updateQuizLoading}
      className="pt-[1rem] quizForm"
    >
      {!quizDataLoading ? (
        <>
          <div>
            <div className="flex justify-center items-center w-full h-[300px] relative object-cover">
              <Image
                loading="lazy"
                src={
                  quizData?.data?.Image?.url
                  && `${process.env.NEXT_PUBLIC_BACKEND_URL}/${quizData?.data?.Image?.url}`
                }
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
                  imageUrlFromBackend={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${quizData?.data?.Image?.url}`}
                />
              </div>
            </div>
          </div>

          <div className="px-[58px] py-[20px] mobile:px-[20px]">
            <div className="py-[20px]">
              <Form.Item
                name="title"
                className="w-full input h-full"
                initialValue={quizData?.data?.title}
              >
                <TextArea
                  autoSize={{ minRows: 1 }}
                  defaultValue={quizData?.data?.title}
                  className="pl-[15px] text-[32px] !font-[600] text-black
          !border-none !outline-none !ring-0
          focus:!border-none focus:!outline-none focus:!ring-0
          shadow-none focus:shadow-none resize-none"
                  placeholder="Enter Title"
                />
              </Form.Item>
            </div>

            <div className="px-3 mb-5 w-full max-w-[400px] grid grid-cols-[210px_1fr] items-center gap-4">
              <div className="flex items-center min-w-[210px]">
                <Image
                  alt="quiz type"
                  src="/assets/icons/quizType.svg"
                  loading="lazy"
                  width={30}
                  height={30}
                  preview={false}
                />
                <div className="text-[12px] font-medium pt-[2px]">Quiz Type</div>
              </div>

              <Form.Item
                name="type"
                className="m-0 w-full subjectSelect"
                initialValue={quizData?.data?.type}
              >
                <Select
                  showSearch
                  placeholder="Select quiz type"
                  optionFilterProp="label"
                  value={quizType}
                  disabled
                  className="min-w-[150px]"
                  onChange={(e) => setQuizType(e)}
                  options={[
                    { label: "MCQ's", value: 'MCQS' },
                    { label: 'Hybrid', value: 'HYBRID' },
                    { label: 'Short Questions', value: 'SHORT_QUESTION' },
                  ]}
                />
              </Form.Item>
            </div>

            <div className="px-3 mb-5 w-full max-w-[400px] grid grid-cols-[210px_1fr] items-center gap-4">
              <div className="flex items-center min-w-[210px]">
                <Image
                  alt="description icon"
                  src="/assets/icons/quizDescription.svg"
                  loading="lazy"
                  width={30}
                  height={30}
                  preview={false}
                />
                <div className="text-[12px] font-medium pt-[2px]">Description</div>
              </div>

              <Form.Item
                name="description"
                className="m-0 w-full"
                initialValue={quizData?.data?.description}
                rules={[{ required: false, message: 'Please enter description!' }]}
              >
                <Input
                  type="text"
                  className="max-h-[30px] text-[14px] font-medium text-black
        !border-none !outline-none !ring-0
        focus:!border-none focus:!outline-none focus:!ring-0
        shadow-none focus:shadow-none !pl-1"
                  placeholder="add quiz description"
                />
              </Form.Item>
            </div>
            <div className="px-3 mb-5 w-full grid grid-cols-[210px_1fr] items-center gap-4">
              <div className="flex items-center min-w-[210px]">
                <Image
                  alt="unit icon"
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
                className="m-0 w-full"
                initialValue={quizData?.data?.Unit?.map((item: any) => item?.id)}
              >
                <Select
                  showSearch
                  mode="multiple"
                  tagRender={subjectTagRender}
                  placeholder="Select Unit"
                  optionFilterProp="label"
                  className="!w-full no-border-select"
                  options={unitOptions}
                  onChange={onChange}
                />
              </Form.Item>
            </div>

            <div className="px-3 mb-5 w-full grid grid-cols-[210px_1fr] items-center gap-4">
              <div className="flex items-center min-w-[210px]">
                <Image
                  alt="lesson icon"
                  src="/assets/icons/lesson_type.svg"
                  loading="lazy"
                  width={30}
                  height={30}
                  preview={false}
                />
                <div className="text-[12px] font-medium">Lesson</div>
              </div>

              <Form.Item
                name="lessonIds"
                className="m-0 w-full"
                initialValue={quizData?.data?.Lesson?.map((item: any) => item?.id)}
                rules={
                  selectedUnit?.length ? [{ required: true, message: 'Please select Lesson' }] : []
                }
              >
                <Select
                  showSearch
                  mode="multiple"
                  tagRender={lessonTagRender}
                  placeholder="Select Lesson"
                  optionFilterProp="label"
                  className="!w-full no-border-select"
                  onSearch={(val) => setSearchLessonString(val)}
                  options={allLessons}
                />
              </Form.Item>
            </div>

            <div className="px-3 mb-5 w-full max-w-[400px] grid grid-cols-[210px_1fr] items-center gap-4">
              <div className="flex items-center min-w-[210px]">
                <Image
                  alt="time icon"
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
                className="m-0 w-full"
                initialValue={quizData?.data?.duration}
                rules={[{ required: true, message: 'Please enter time!' }]}
              >
                <Input
                  type="text"
                  className="max-h-[30px] text-[14px] font-medium text-black
        !border-none !outline-none !ring-0
        focus:!border-none focus:!outline-none focus:!ring-0
        shadow-none focus:shadow-none !pl-1"
                  placeholder="2 - 3 Hours"
                />
              </Form.Item>
            </div>

            <div className="px-3 mb-5 w-full max-w-[400px] grid grid-cols-[210px_1fr] items-center gap-4">
              <div className="flex items-center min-w-[210px]">
                <Image
                  alt="difficulty icon"
                  src="/assets/icons/difficult.svg"
                  loading="lazy"
                  width={30}
                  height={30}
                  preview={false}
                />
                <div className="text-[12px] font-medium">Difficulty</div>
              </div>

              <Form.Item
                name="difficulty"
                className="m-0 w-full difficultySelectDropdown"
                initialValue={quizData?.data?.difficulty}
              >
                <Select
                  showSearch
                  maxTagCount={1}
                  placeholder="Select Difficulty"
                  optionFilterProp="label"
                  className="min-w-[150px]"
                  options={[
                    { value: 'EASY', label: 'Easy' },
                    { value: 'MEDIUM', label: 'Medium' },
                    { value: 'HARD', label: 'Hard' },
                    { value: 'EXPERT', label: 'Expert' },
                  ]}
                />
              </Form.Item>
            </div>

            <div className="flex justify-end items-center w-full">
              <Button
                onClick={() => updateQuizData()}
                className="flex justify-center items-center text-[16px] font-[500] !text-white !bg-primary_color hover:!bg-primary_color p-[15px]"
              >
                Save
              </Button>
            </div>
            <div className="h-full w-full pt-4 pb-2 mt-3 ">
              {quizData?.data?.Question?.map((ques: any, index: any) => (
                <QuizViewCard key={ques?.id} ques={ques} index={index} refetch={refetch} />
              ))}
            </div>

            <Form.List name="questions" key={questionsResetKey}>
              {(fields, { add, remove }) => (
                <>
                  {fields.map(({ key, name, ...restField }, index) => (
                    <div key={key} className="px-[14px]">
                      <div className="w-full flex justify-between items-end py-3">
                        <p className="text-[18px] text-text_color">
                          Question No.
                          {' '}
                          {quizData?.data?.Question?.length + index + 1}
                        </p>
                        <div className="flex gap-2 quizSelector">
                          <Form.Item
                            {...restField}
                            name={[name, 'marks']}
                            rules={[{ required: true, message: 'Please enter marks' }]}
                          >
                            <Input
                              className="w-full max-w-[105px] !h-[38px] !rounded-[5px] !border-none text-center bg-[#F6F6F6] text-text_color text-[14px]"
                              placeholder="Marks"
                            />
                          </Form.Item>

                          <Form.Item
                            {...restField}
                            name={[name, 'type']}
                            initialValue={lastSelectedType}
                            rules={[{ required: true }]}
                          >
                            <Select
                              value={quizType === 'SHORT_QUESTION' ? 'SHORT_QUESTION' : 'MCQS'}
                              options={[
                                {
                                  label: 'Muliple Choice',
                                  value: 'MCQ',
                                  disabled: quizType === 'SHORT_QUESTION',
                                },
                                {
                                  label: 'Short Q’s / Answer',
                                  value: 'SHORT_QUESTION',
                                  disabled: quizType === 'MCQS',
                                },
                                {
                                  label: 'Images',
                                  value: 'Images',
                                  disabled: quizType === 'SHORT_QUESTION',
                                },
                              ]}
                              className="w-full min-w-[170px] !h-[38px] !rounded-[5px] !border-none text-center bg-[#F6F6F6] text-text_color text-[14px]"
                              onChange={(value) => handleTypeChange(value, index)} // Pass index
                              placeholder="Multiple Choices"
                            />
                          </Form.Item>
                          {fields.length > 1 && (
                            <MinusCircleOutlined
                              onClick={() => remove(name)}
                              className="text-red-500"
                            />
                          )}
                        </div>
                      </div>
                      <div className="w-full bg-[#EEEFEF] h-[2px] my-2" />
                      <div className="flex gap-[3%] quizImgUploader py-3">
                        <Form.Item
                          name={[name, 'question']}
                          rules={[
                            {
                              required: true,
                              message: 'Please enter question',
                            },
                          ]}
                        >
                          <Input.TextArea
                            placeholder="Type Question..."
                            className="bg-[#F6F6F6] text-text_color text-[15px] !font-[400] border-[1px] h-full max-h-[120px] overflow-auto border-solid border-[#EEEFEF] rounded-[10px] !p-3 w-[70%]"
                            autoSize={{ minRows: 4 }}
                          />
                        </Form.Item>
                        <TextQuizImgUploader name={name} form={form} fieldName="questionImage" />
                      </div>
                      {/* Conditionally render components based on selected type */}
                      <Form.Item
                        shouldUpdate={(prev, current) => prev?.questions?.[name]?.type !== current?.questions?.[name]?.type}
                      >
                        {({ getFieldValue }) => {
                          const selectedType = getFieldValue(['questions', name, 'type']);

                          if (selectedType === 'Images') return <ImagesQuestion form={form} name={name} />;
                          if (selectedType === 'SHORT_QUESTION') return '';
                          return <TextQuestion form={form} name={name} />;
                        }}
                      </Form.Item>
                      <div className="w-full flex flex-row justify-between items-center py-4">
                        {/* {name !== currentQues && (
                          <Form.Item>
                            <Button
                              type="dashed"
                              onClick={() => add({ type: lastSelectedType })}
                              icon={<PlusOutlined />}
                            >
                              Add New Question
                            </Button>
                          </Form.Item>
                        )} */}
                        {name === currentQues && (
                          <Form.Item className="flex justify-end">
                            <div className="flex items-center gap-3">
                              <Button
                                type="primary"
                                htmlType="submit"
                                disabled={isLoading}
                                className="flex justify-center items-center text-[18px] font-[500] !text-white !bg-primary_color hover:!bg-primary_color py-[20px] rounded-[21px] px-[20px]"
                              >
                                Save
                              </Button>
                              <Button
                                type="primary"
                                onClick={handleCancelQuestion}
                                disabled={isLoading}
                                className="flex justify-center items-center text-[18px] font-[500] bg-[#868686] text-white border-0 py-[20px] rounded-[21px] px-[20px]"
                              >
                                Cancel
                              </Button>
                            </div>
                          </Form.Item>
                        )}
                      </div>
                    </div>
                  ))}
                  <div className="px-[14px] py-4">
                    <Form.Item>
                      <Button
                        type="dashed"
                        onClick={() => add({ type: lastSelectedType })}
                        icon={<PlusOutlined />}
                        disabled={fields.length - 1 === currentQues}
                      >
                        Add New Question
                      </Button>
                    </Form.Item>
                  </div>
                </>
              )}
            </Form.List>
          </div>
        </>
      ) : (
        <div className="flex justify-center items-center">
          <Spin />
        </div>
      )}
    </Form>
  );
}
