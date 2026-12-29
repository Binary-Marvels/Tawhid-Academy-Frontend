/* eslint-disable @typescript-eslint/no-unused-expressions */
/* eslint-disable no-sequences */
/* eslint-disable react/require-default-props */
import {
 Button, Form, Image, Input, message as antdMessage, Select,
} from 'antd';
import { useRouter } from 'next/router';
import React, {
 useEffect, useMemo, useRef, useState,
} from 'react';
import { useInfiniteQuery, useMutation } from 'react-query';
import { customMessage as message } from '../../Shared/CustomMessage/CustomMessage';
import {
  completeLesson,
  getLessonsCompleted,
  updateCompletedSlides,
} from '../../../services/lesson';
import useDebounce from '../../../utils/debounce';

export default function SessionActionButtons({
  quizData,
  prevLoading,
  isLoading,
  courseId,
  studentId,
  lessonId,
  isCompleted,
  refetch,
  isDummy,
  currentLessonId,
  slotId,
  setNextLesson,
  setPrevLesson,
  isNextLesson,
  isPreviousLesson,
  currentUnitId,
  completedSlides,
  containerRef,
  noOfSlides,
  setLessonId,
  ids,
  isDemo,
  demoId,
  lessonAttemptId,
}: {
  quizData: any;
  isLoading: boolean;
  prevLoading: boolean;
  isCompleted: boolean;
  courseId: number;
  completedSlides: number;
  noOfSlides: number;
  studentId: number;
  lessonId: number;
  refetch: any;
  isDummy: boolean;
  currentLessonId?: number;
  slotId: number;
  setNextLesson: any;
  setPrevLesson: any;
  isNextLesson: any;
  isPreviousLesson: any;
  containerRef: any;
  currentUnitId: any;
  setLessonId?: any;
  ids?: any;
  isDemo?: any;
  demoId?: any;
  lessonAttemptId?: any;
}) {
  const [form] = Form.useForm();
  const router = useRouter();
  const [searchLessonString, setSearchLessonString] = useState<string | null>('');

  const debouncedSearchLessonTerm = useDebounce(searchLessonString, 300);

  const {
    data: lessonAttemptData,
    isLoading: lessonLoading,
    fetchNextPage: fetchNextPageLesson,
    hasNextPage: hasNextPageLesson,
    refetch: lessonRefetch,
  } = useInfiniteQuery(
    ['attempt-lesson', currentLessonId],
    ({ pageParam = 0 }) => getLessonsCompleted({
        skip: pageParam,
        take: 10,
        search: debouncedSearchLessonTerm,
        courseId: ids?.courseId,
        studentUserId: ids?.studentUserId,
        lessonId: currentLessonId,
      }),

    {
      keepPreviousData: true,
      refetchOnWindowFocus: false,
      refetchOnMount: false,
      refetchOnReconnect: false,
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
      enabled: !!ids?.courseId && !!ids?.studentUserId,
    },
  );

  const flattedLessonData = lessonAttemptData?.pages?.flatMap((page) => page?.data) || [];

  const handleLoadMoreLessons = (event: any) => {
    event.stopPropagation();
    if (hasNextPageLesson) {
      fetchNextPageLesson();
    }
  };

  const allLessons = [
    ...flattedLessonData.map((item: any) => ({
      key: item?.id,
      label:
        item?.unitSequence !== undefined && item?.unitSequence !== Number.MAX_SAFE_INTEGER
          ? `Unit ${item.unitSequence}: ${item?.title}`
          : item?.title,
      value: item?.id,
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
    if (completedSlides !== undefined && completedSlides !== null) {
      form.setFieldsValue({ noOfSlides: completedSlides });
    }
  }, [completedSlides, form]);

  const { mutate: completeSildes, isLoading: completeSlidesLoading } = useMutation(
    updateCompletedSlides,
    {
      onSuccess: () => {
        antdMessage.success('Saved Successfully');
        form.resetFields();
        if (refetch) {
          refetch();
        }
      },
      onError: (error: any) => {
        message.error(error?.response?.data?.message || 'Failed to update completed slides');
      },
    },
  );

  const onFinish = (values: any) => {
    if (isDemo) {
      if (!demoId) {
        message.error('Demo ID is missing');
        return;
      }
    } else if (lessonAttemptId && !lessonAttemptId) {
      message.error('Please start the lesson before completing the slides');
      return;
    }

    const id = isDemo ? demoId : lessonAttemptId;

    completeSildes({
      id,
      isDemo,
      completedSlides: Number(values.noOfSlides),
    });
  };

  const quizIds = useMemo(() => {
    if (!quizData || quizData?.length === 0) return null;

    // A quiz that was already submitted must not come back as "Take Quiz" because a
    // second, never-used attempt row for the same quiz is still ASSIGNED, and a quiz
    // with two such rows is one quiz, not two.
    const submittedQuizIds = new Set(
      quizData?.filter((q: any) => q?.status && q.status !== 'ASSIGNED')?.map((q: any) => q?.quizId),
    );
    const seenQuizIds = new Set<number>();
    const assignedQuizzes = quizData?.filter((q: any) => {
      if (q?.status !== 'ASSIGNED') return false;
      if (submittedQuizIds.has(q?.quizId) || seenQuizIds.has(q?.quizId)) return false;
      seenQuizIds.add(q?.quizId);
      return true;
    });

    if (assignedQuizzes?.length === 0) return null;

    // Sort ASSIGNED quizzes by LessonQuizSequence.sequence
    const sorted = [...assignedQuizzes]?.sort((a, b) => {
      const seqA = a?.Quiz?.LessonQuizSequence?.[0]?.sequence ?? Infinity;
      const seqB = b?.Quiz?.LessonQuizSequence?.[0]?.sequence ?? Infinity;
      return seqA - seqB;
    });

    return {
      quizId: sorted[0]?.quizId,
      quizAttemptId: sorted[0]?.id,
      count: assignedQuizzes?.length,
    };
  }, [quizData]);

  //  const QuizAttempt = slotData?.LessonAttempt[0]?.QuizAttempt;
  const hasAssigned = !!quizIds;

  const { mutate, isLoading: completeLoading } = useMutation(completeLesson, {
    onSuccess: (res) => {
      antdMessage.success(res?.message);
      refetch();
      if (lessonRefetch) {
        lessonRefetch();
      }
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message || 'Failed to complete lesson');
    },
  });
  const handleCompleteLesson = () => {
    mutate({
      courseId,
      studentId,
      lessonId,
      slotId,
    });
  };

  const handlePreviousLesson = () => {
    setPrevLesson({ lessonId: currentLessonId, unitId: currentUnitId });
    setNextLesson({ lessonId: null, unitId: null });
    setTimeout(() => {
      containerRef.current?.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    }, 100);
    setLessonId(null);
  };

  // After Next Lesson, keep the Next Lesson button in view instead of jumping
  // to the top, so the teacher can carry on from the same place.
  const nextLessonBtnRef = useRef<HTMLButtonElement>(null);
  const scrollToNextBtnAfterLoad = useRef(false);

  const handleNextLesson = () => {
    (setNextLesson({ lessonId: currentLessonId, unitId: currentUnitId }),
      setPrevLesson({ lessonId: null, unitId: null }));
    scrollToNextBtnAfterLoad.current = true;
    setLessonId(null);
  };

  useEffect(() => {
    if (!scrollToNextBtnAfterLoad.current || isLoading) return undefined;
    scrollToNextBtnAfterLoad.current = false;

    const scrollToNextBtn = () => nextLessonBtnRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });

    // The slide viewer finishes sizing shortly after the lesson arrives and
    // moves the button, so scroll once now and once more after it settles.
    const frame = requestAnimationFrame(scrollToNextBtn);
    const settle = setTimeout(scrollToNextBtn, 600);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settle);
    };
  }, [isLoading, currentLessonId]);

  const isCompletedSlides = completedSlides === noOfSlides;
  const isCompleteButtonDisabled = hasAssigned || isCompleted || isDummy || !isCompletedSlides;

  return (
    <Form
      form={form}
      onFinish={onFinish}
      disabled={lessonLoading}
      className="flex w-full items-start"
    >
      <div className="flex flex-wrap items-center gap-4 w-full">
        <Form.Item
          name="noOfSlides"
          className="mb-0 w-[100px] shrink-0"
          initialValue={completedSlides}
          rules={[
            { required: true, message: 'Enter number of slides completed!' },
            {
              validator: (_, value) => {
                if (value === undefined || value === null || value === '') {
                  return Promise.resolve();
                }
                if (Number(value) > Number(noOfSlides)) {
                  return Promise.reject(
                    new Error(`Slides completed cannot be more than ${noOfSlides ?? 0}`),
                  );
                }
                if (Number(value) < 0) {
                  return Promise.reject(new Error('Slides completed cannot be negative.'));
                }
                return Promise.resolve();
              },
            },
          ]}
        >
          <Input
            type="number"
            min={0}
            onKeyDown={(e) => {
              if (e.key === '-' || e.key === 'e' || e.key === '+') {
                e.preventDefault();
              }
            }}
            placeholder="Write No. of Slides Completed"
            className="rounded-[5px] bg-[#F6F6F6] border-[1px] placeholder:text-[14px] border-[#D5D5D5] border-solid h-[36px] px-[13px] py-[6px] minTabletlg:min-w-[80px] !w-full"
          />
        </Form.Item>

        <Form.Item className="mb-0 w-[120px] shrink-0">
          <Button
            type="primary"
            htmlType="submit"
            loading={completeSlidesLoading}
            className="rounded-[5px] !bg-[#00D200] !shadow-none hover:!bg-[#00cc00] text-[14px] font-[500] border-[1px] border-[#EEEFEF] border-solid h-[36px] !w-full px-[13px] py-[6px]"
          >
            Submit
          </Button>
        </Form.Item>

        <Button
          className={`bg-[#FF6633] font-[500] h-[36px] text-[14px] leading-[100%] text-white px-[15px] py-[6px] rounded-[4.5px] space-x-[3px] shrink-0
        ${quizIds && 'hover:!bg-[#d15228] hover:!border-[#d15228] hover:!text-white'}`}
          onClick={(e) => {
            e?.preventDefault();
            e?.stopPropagation();
            router.push(
              `/quizzes/attempt-quiz?id=${quizIds?.quizId}&attemptId=${quizIds?.quizAttemptId}`,
            );
          }}
          disabled={!quizIds}
        >
          <Image
            src="/assets/icons/quizWhite.svg"
            width={20}
            height={20}
            alt="take quiz"
            preview={false}
          />
          <span>
            Take Quiz
            {quizIds?.count ? ` (${quizIds?.count})` : ''}
          </span>
        </Button>

        {!isCompleted ? (
          <Button
            className={`bg-[#2cac4c] font-[500] h-[36px] text-[14px] leading-[100%] text-white px-[15px] py-[6px] rounded-[4.5px] space-x-[3px] shrink-0 ${
              !isCompleteButtonDisabled && 'hover:!bg-[#2cac4c] hover:!text-white'
            }`}
            disabled={isCompleteButtonDisabled}
            onClick={handleCompleteLesson}
            loading={completeLoading}
          >
            <Image
              src="/assets/icons/tickWhite.svg"
              width={16}
              height={16}
              alt="complete"
              preview={false}
            />
            <span>Complete Lesson</span>
          </Button>
        ) : (
          <Button
            className="bg-[#34C759] font-[500] h-[36px] text-[14px] leading-[100%] text-white px-[15px] py-[6px] rounded-[4.5px] space-x-[3px] hover:!bg-[#2cac4c] hover:!text-white cursor-not-allowed shrink-0"
            loading={completeLoading}
          >
            <Image
              src="/assets/icons/tickWhite.svg"
              width={16}
              height={16}
              alt="complete"
              preview={false}
            />
            <span>Lesson Completed</span>
          </Button>
        )}

        <Button
          className={`bg-[#45A6CC] font-[500] h-[36px] text-[14px] leading-[100%] text-white px-[15px] py-[6px] rounded-[4.5px] space-x-[3px] shrink-0 ${
            isPreviousLesson
              ? 'hover:!bg-[#3495bb] hover:!border-[#3495bb] hover:!text-white'
              : 'cursor-not-allowed opacity-60'
          }`}
          onClick={() => handlePreviousLesson()}
          loading={prevLoading}
          disabled={!isPreviousLesson}
        >
          <Image
            src="/assets/icons/lessonWhite.svg"
            width={23}
            height={23}
            alt="complete"
            preview={false}
          />
          <span>Previous Lesson</span>
        </Button>

        <Button
          ref={nextLessonBtnRef}
          className={`bg-[#F79029] font-[500] h-[36px] text-[14px] leading-[100%] text-white px-[15px] py-[6px] rounded-[4.5px] space-x-[3px] shrink-0 ${
            isNextLesson
              ? 'hover:!bg-[#cf7821] hover:!border-[#cf7821] hover:!text-white'
              : 'cursor-not-allowed opacity-60'
          }`}
          onClick={() => handleNextLesson()}
          loading={isLoading}
          disabled={!isNextLesson}
        >
          <Image
            src="/assets/icons/lessonWhite.svg"
            width={23}
            height={23}
            alt="next"
            preview={false}
          />
          <span>Next Lesson</span>
        </Button>

        <Select
          showSearch
          placeholder="Select Lesson"
          optionFilterProp="label"
          className="flex-1 min-w-[200px] max-w-[250px] !h-[35px]"
          onChange={(e) => {
            if (setLessonId) {
              setLessonId(e);
              setTimeout(() => {
                containerRef.current?.scrollTo({
                  top: 0,
                  behavior: 'smooth',
                });
              }, 100);
            }
          }}
          onSearch={(val) => setSearchLessonString(val)}
          options={allLessons}
        />
      </div>
    </Form>
  );
}
