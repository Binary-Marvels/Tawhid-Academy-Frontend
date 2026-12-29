/* eslint-disable no-nested-ternary */
/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/prop-types */
/* eslint-disable no-bitwise */
/* eslint-disable no-plusplus */
import React, { useEffect, useState } from 'react';
import {
 Button, Input, Select, Form, message, Image,
} from 'antd';
import { MinusCircleOutlined, CloseOutlined } from '@ant-design/icons';
import { useInfiniteQuery, useMutation } from 'react-query';
import { useRouter } from 'next/router';
import TextQuestion from './TextQuestion';
import ImagesQuestion from './ImagesQuestion';
import TextQuizImgUploader from './TextQuizImgUploader';
import { addQuestion, createQuiz } from '../../../services/quiz';
import AddImage from '../../Shared/AddImage/AddImage';
import { FileInterface } from '../../Shared/FileInterface/File.interface';
import { getUnits } from '../../../services/units';
import useDebounce from '../../../utils/debounce';
import { getLessons } from '../../../services/lesson';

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

export default function AddQuizForm() {
  const [form] = Form.useForm();
  const [quizId, setQuizId] = useState<number | null>(null);
  const [quizType, setQuizType] = useState<string>('MCQS');
  const router = useRouter();
  const { query } = router;
  const { lessonId } = query;
  const parsedId = lessonId ? Number(lessonId) : null;
  const [currentQues, setCurrentQues] = useState<number>(0);
  const [lastSelectedType, setLastSelectedType] = useState('MCQ'); // Track the last selected type
  const [selectedUnit, setSelectedUnit] = useState<[]>(); // Track the last selected type
  const [fileList, setFileList] = useState<FileInterface[]>([]);
  const [searchLessonString, setSearchLessonString] = useState<string | null>('');

  const debouncedSearchLessonTerm = useDebounce(searchLessonString, 300);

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

  const getColorByCourse = (input: string): string => {
    let hash = 0;
    for (let i = 0; i < input.length; i++) {
      hash = input.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % colorPalette.length;
    return colorPalette[index];
  };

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
  useEffect(() => {
    if (!parsedId || allLessons?.length === 0) return;

    form?.setFieldsValue({
      lessonIds: parsedId,
    });
  }, [parsedId, allLessons, form]);
  const lessonMap = Object.fromEntries(allLessons.map((opt) => [opt.value, opt]));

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

  const subjectMap = Object.fromEntries(unitOptions.map((opt) => [opt.value, opt]));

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

  const { mutate: create, isLoading: createLoading } = useMutation(
    (data: any) => createQuiz(data),
    {
      onSuccess: (res) => {
        message.success('Quiz created successfully');
        setCurrentQues(currentQues + 1);
        setQuizId(res?.quiz?.id);
        router.push(`/quizzes/edit-quiz?id=${res?.quiz?.id}`);
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
    },
  );

  const { mutate: updateQuestions, isLoading: updateLoading } = useMutation(
    (data: any) => addQuestion(data),
    {
      onSuccess: (res) => {
        message.success(res?.message);
        setCurrentQues(currentQues + 1);
      },
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
    },
  );

  const onFinish = (values: any) => {
    const formData = new FormData();
    if (currentQues === 0) {
      if (currentQues === 0 && fileList?.[0]?.originFileObj) {
        const originFile = fileList[0].originFileObj;
        if (originFile instanceof File) {
          formData.append('quizImage', originFile);
        }
      }
      formData.append('quizTitle', values?.quizTitle);
      formData.append('description', values?.description);
      formData.append('unitIds', JSON.stringify(values?.unitIds));
      formData.append('difficulty', values?.difficulty);
      const lessonIds = Array.isArray(values?.lessonIds)
        ? values.lessonIds
        : values?.lessonIds
        ? [values.lessonIds]
        : [];

      formData.append('lessonIds', JSON.stringify(lessonIds));
      // formData.append('lessonIds', JSON.stringify(values?.lessonIds));
    }
    formData.append('marks', values?.questions[currentQues]?.marks);
    formData.append(
      'questionType',
      values?.questions[currentQues]?.type === 'Images'
        ? 'MCQ'
        : values?.questions[currentQues]?.type,
    );
    formData.append('quizType', quizType);
    formData.append('duration', values?.timeDuration);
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

    if (currentQues === 0) {
      create({ data: formData });
    } else {
      updateQuestions({ id: quizId, data: formData });
    }
  };

  const handleTypeChange = (value: any, index: number) => {
    const questions = form.getFieldValue('questions');

    // Keep existing fields related to the question type
    const currentQuestion = questions[index] || {};

    const newQuestion = {
      type: value,
      marks: currentQuestion.marks || '',
      questionImage: currentQuestion.questionImage || '',
      question: currentQuestion.question || '',
    };

    questions[index] = newQuestion;
    form.setFieldsValue({ questions });
    setLastSelectedType(value);
  };

  const onChange = (value: any) => {
    setSelectedUnit(value);
  };

  useEffect(() => {
    form.setFieldsValue({ questions: [{}] });
  }, [form]);

  useEffect(() => {
    const questions = form.getFieldValue('questions') || [];

    if (quizType === 'SHORT_QUESTION') {
      // Set all questions to SHORT_QUESTION type
      const updatedQuestions = questions.map((q: any) => ({
        ...q,
        type: 'SHORT_QUESTION',
      }));
      form.setFieldsValue({ questions: updatedQuestions });
      setLastSelectedType('SHORT_QUESTION');
    } else if (quizType === 'MCQS') {
      // Set all questions to MCQ type
      const updatedQuestions = questions.map((q: any) => ({
        ...q,
        type: 'MCQ',
      }));
      form.setFieldsValue({ questions: updatedQuestions });
      setLastSelectedType('MCQ');
    } else if (quizType === 'HYBRID') {
      // For hybrid, keep existing types or default to MCQ
      const updatedQuestions = questions.map((q: any) => ({
        ...q,
        type: q.type || 'MCQ',
      }));
      form.setFieldsValue({ questions: updatedQuestions });
    }
  }, [quizType, form]);

  return (
    <Form
      form={form}
      onFinish={onFinish}
      disabled={createLoading || updateLoading}
      className="pt-[1rem] quizForm h-full"
    >
      <AddImage
        uploadButtonMutate={false}
        fileList={fileList}
        setFileList={setFileList}
        aspect={4}
      />

      <div className="px-[58px] py-[20px] mobile:px-[20px]">
        <div className="py-[20px] pl-1">
          <Form.Item
            name="quizTitle"
            className="w-full input h-full"
            rules={[{ required: true, message: 'Please enter quiz title' }]}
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

          <Form.Item className="m-0">
            <Select
              showSearch
              placeholder="Select quiz type"
              optionFilterProp="label"
              value={quizType}
              onChange={(e) => setQuizType(e)}
              className="min-w-[150px] w-full subjectSelect"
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
              alt="description"
              src="/assets/icons/quizDescription.svg"
              loading="lazy"
              width={30}
              height={30}
              preview={false}
            />
            <div className="text-[12px] font-medium pt-[2px]">Description</div>
          </div>

          <Form.Item name="description" className="m-0 w-full" rules={[{ required: false }]}>
            <Input
              type="text"
              placeholder="add quiz description"
              className="max-h-[30px] text-[14px] font-[500] text-black
        !border-none !outline-none !ring-0
        focus:!border-none focus:!outline-none focus:!ring-0
        shadow-none focus:shadow-none !pl-1"
            />
          </Form.Item>
        </div>

        <div className="px-3 mb-5 w-full grid grid-cols-[210px_1fr] items-center gap-4">
          <div className="flex items-center min-w-[210px]">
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
            className="m-0 w-full"
            rules={[{ required: true, message: 'Please select Unit' }]}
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
              alt="lesson"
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
              disabled={!parsedId && !selectedUnit?.length}
            />
          </Form.Item>
        </div>

        <div className="px-3 mb-5 w-full max-w-[400px] grid grid-cols-[210px_1fr] items-center gap-4">
          <div className="flex items-center min-w-[210px]">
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
            className="m-0 w-full"
            rules={[{ required: true, message: 'Please enter time!' }]}
          >
            <Input
              type="text"
              placeholder="2 - 3 Hours"
              className="max-h-[30px] text-[14px] font-[500] text-black
        !border-none !outline-none !ring-0
        focus:!border-none focus:!outline-none focus:!ring-0
        shadow-none focus:shadow-none !pl-1"
            />
          </Form.Item>
        </div>

        <div className="px-3 mb-5 w-full max-w-[400px] grid grid-cols-[210px_1fr] items-center gap-4">
          <div className="flex items-center min-w-[210px]">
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

          <Form.Item
            name="difficulty"
            className="m-0 w-full difficultySelectDropdown"
            initialValue="EASY"
          >
            <Select
              showSearch
              maxTagCount={1}
              placeholder="Select Difficulty"
              optionFilterProp="label"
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

        <Form.List name="questions">
          {(fields, { remove }) => (
            <>
              {fields.map(({ key, name, ...restField }, index) => (
                <div key={key} className="px-[14px]">
                  <div className="w-full flex justify-between items-end py-3">
                    <p className="text-[18px] text-text_color">
                      Question No
                      {index + 1}
                    </p>
                    <div className="flex flex-row mobilesm:flex-col gap-2 quizSelector">
                      <Form.Item
                        {...restField}
                        name={[name, 'marks']}
                        rules={[{ required: true, message: 'Please enter marks' }]}
                      >
                        <Input
                          className="mobilesm:min-w-[170px] w-full max-w-[105px] !h-[38px] !rounded-[5px] !border-none text-center bg-[#F6F6F6] text-text_color text-[14px]"
                          placeholder="Marks"
                          type="number"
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
                          placeholder="Multiple Choices"
                          className="w-full min-w-[170px] !h-[38px] !rounded-[5px] !border-none text-center bg-[#F6F6F6] text-text_color text-[14px]"
                          onChange={(value) => handleTypeChange(value, index)}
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
                      rules={[{ required: true, message: 'Please enter question' }]}
                    >
                      <Input.TextArea
                        placeholder="Type Question..."
                        className="bg-[#F6F6F6] text-text_color text-[15px] !font-[400] border-[1px] h-full max-h-[120px] overflow-auto border-solid border-[#EEEFEF] rounded-[10px] !p-3 w-[70%]"
                        autoSize={{ minRows: 4 }}
                      />
                    </Form.Item>
                    <TextQuizImgUploader name={name} form={form} fieldName="questionImage" />
                  </div>
                  <Form.Item
                    // eslint-disable-next-line max-len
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
                            disabled={createLoading || updateLoading}
                            className="flex justify-center items-center text-[18px] font-[500] !text-white !bg-primary_color hover:!bg-primary_color py-[20px] rounded-[21px] px-[20px]"
                          >
                            Save
                          </Button>
                          <Button
                            type="primary"
                            onClick={() => router.back()}
                            disabled={createLoading || updateLoading}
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
              {/* <div className="px-[14px] py-4">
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
              </div> */}
            </>
          )}
        </Form.List>
      </div>
    </Form>
  );
}
