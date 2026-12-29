/* eslint-disable no-restricted-globals */
/* eslint-disable @typescript-eslint/no-unused-vars */
import React, { useEffect, useState } from 'react';
import { InfiniteData, useInfiniteQuery, useMutation } from 'react-query';
import { useRouter } from 'next/router';
import {
 Button, Empty, Image, Pagination, Spin,
} from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import { DragDropContext, Draggable, Droppable } from 'react-beautiful-dnd';
import { getQuizzes, lessonQuizSequence } from '../../../services/quiz';
import LmsCard from '../../Shared/LmsCard/LmsCard';
import LmsList from '../../Shared/LmsList/LmsList';
import { customMessage as message } from '../../Shared/CustomMessage/CustomMessage';

function QuizSection() {
  const router = useRouter();
  const { id } = router.query;
  const lessonId = Number(id);
  const raw = localStorage.getItem('toheeda-academy') as any;
  const parsedDataUser = JSON.parse(raw);
  const userRole = parsedDataUser?.User?.role;
  const [take, setTake] = useState<number>(10);
  const [skip, setSkip] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(10);
  const [reorderedQuizzes, setReorderedQuizzes] = useState<any[]>([]);

  const urlParams = new URLSearchParams(window.location.search);
  const [currentView, setCurrentView] = useState<string | null>(urlParams.get('view'));
  const [calWidth, setCalWidth] = useState<number>(100);

  // eslint-disable-next-line consistent-return
  useEffect(() => {
    const divWidth = document.getElementById('divWidth');

    if (divWidth instanceof Element) {
      const resizeObserver = new ResizeObserver((entries) => {
        // eslint-disable-next-line no-restricted-syntax
        for (const entry of entries) {
          const { width } = entry.contentRect;
          setCalWidth(width);
        }
      });

      resizeObserver.observe(divWidth);

      // cleanup
      return () => {
        resizeObserver.disconnect();
      };
    }
  }, []);

  const {
    data: QuizData,
    isLoading,
    refetch,
  } = useInfiniteQuery(
    ['get-quiz-by-lessonId', lessonId, skip, take, currentView],
    () => getQuizzes({
        lessonId,
        skip,
        take,
        pagination: currentView === 'card-view' ? 'true' : 'false',
      }),
    {
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      select: (res: InfiniteData<any>) => ({
        pages: res?.pages?.map((val) => val?.quizzes)?.flat(),
        pageParams: res?.pages[0]?.count,
      }),
      enabled: !!id,
      refetchOnWindowFocus: false,
      onSuccess: (data) => {
        setReorderedQuizzes(data?.pages || []);
      },
    },
  );

  const count: any = QuizData?.pageParams ? QuizData?.pageParams : QuizData?.pages?.length;

  const handlePagination = (page: number, size: number) => {
    setSkip(size * (page - 1));
    setTake(size);
    setCurrentPage(page);
    setPageSize(size);
  };

  const handleViewChange = (view: string) => {
    setCurrentView(view);
    urlParams.set('view', view);
    const newUrl = `${window.location.pathname}?${urlParams.toString()}`;
    history.pushState({}, '', newUrl);
  };

  useEffect(() => {
    const calc = Math.floor(calWidth / 275);
    if (calWidth > 564) {
      if (calc === 6) {
        setTake(18);
        setPageSize(18);
      } else if (calc === 5) {
        setTake(15);
        setPageSize(15);
      } else if (calc === 4) {
        setTake(12);
        setPageSize(12);
      } else if (calc === 3) {
        setTake(9);
        setPageSize(9);
      } else if (calc === 2) {
        setTake(10);
        setPageSize(10);
      }
    }
  }, [calWidth]);

  const { mutate } = useMutation(lessonQuizSequence, {
    onSuccess: (res: any) => {
      message.success(res?.message);
      refetch();
    },
    onError: (err: { response: { data: { message: string } } }) => {
      const errorMessage = err?.response?.data?.message || 'An error occurred';
      message.error(errorMessage);
    },
  });

  const handleDragEnd = (result: any) => {
    if (!result?.destination) return;

    const reordered = [...reorderedQuizzes];
    const [removed] = reordered.splice(result?.source?.index, 1);
    reordered.splice(result?.destination?.index, 0, removed);

    const reorderedWithSequence = reordered?.map((quiz, index) => ({
      ...quiz,
      sequence: index + 1,
    }));

    setReorderedQuizzes(reorderedWithSequence);

    // Build the payload: sequences with unitId and sequenceNumber
    const sequences = reorderedWithSequence?.flatMap((lessonQuiz) => ({
      quizId: lessonQuiz?.id, // default or fetched
      lessonId: Number(id),
      sequenceNumber: lessonQuiz?.sequence,
    }));

    mutate({ sequences });
  };

  return (
    <>
      <div className="justify-between flex items-center mb-8">
        <div className="flex flex-col gap-2 juststify-start items-start">
          <p className="text-text_color text-[16px] font-[600] leading-[20px]">
            Quizzes (
            {count}
            )
          </p>
        </div>
        {userRole !== 'TEACHER' && (
          <div className="flex gap-x-4 items-center">
            <Button
              icon={<PlusOutlined />}
              className="w-[140px] h-[32px] border-[2px] py-[10px] px-[20px] rounded-[20px] flex items-center justify-center gap-3 !bg-primary_color hover:!bg-primary_color !text-white font-[900] text-[12px] !border-primary_color hover:bg-none"
              onClick={() => {
                router.push({
                  pathname: '/quizzes/add-quiz',
                  query: {
                    lessonId,
                    returnUrl: router.asPath,
                  },
                });
              }}
            >
              Add Quiz
            </Button>

            <div className="flex gap-2 justify-center items-center">
              {currentView === 'list-view' ? (
                <Button
                  onClick={() => handleViewChange('card-view')}
                  icon={(
                    <Image
                      src="/assets/icons/grid.svg"
                      width={18}
                      height={18}
                      alt="grid"
                      preview={false}
                    />
                  )}
                  className="!border-primary_color !rounded-[5px] !h-[32px] !w-[32px]"
                />
              ) : (
                <Button
                  onClick={() => handleViewChange('list-view')}
                  icon={(
                    <Image
                      src="/assets/icons/list_view.svg"
                      width={18}
                      height={16}
                      alt="list"
                      preview={false}
                    />
                  )}
                  className="!border-primary_color !rounded-[5px] !h-[32px] !w-[32px]"
                />
              )}
            </div>
          </div>
        )}
      </div>

      {QuizData && QuizData?.pages?.length > 0 && isLoading && <Spin spinning />}
      {QuizData && QuizData?.pages?.length > 0 && !isLoading && (
        <div className="min-h-[calc(100vh-660px)]">
          {currentView === 'list-view' ? (
            <DragDropContext onDragEnd={handleDragEnd}>
              <Droppable droppableId="quiz-list">
                {(provided: any) => (
                  <div
                    ref={provided?.innerRef}
                    {...provided?.droppableProps}
                    className="flex flex-col gap-[5px] w-full"
                  >
                    {reorderedQuizzes?.map((item: any, index: number) => (
                      <Draggable key={item?.id} draggableId={item?.id?.toString()} index={index}>
                        {(draggableProvided: any) => (
                          <div
                            ref={draggableProvided?.innerRef}
                            {...draggableProvided?.draggableProps}
                            {...draggableProvided?.dragHandleProps}
                          >
                            <LmsList card={item} type="quiz" key={item?.id} returnUrl />
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided?.placeholder}
                  </div>
                )}
              </Droppable>
            </DragDropContext>
          ) : (
            <>
              <div className="flex w-full h-full justify-start items-center flex-wrap gap-[20px]">
                {reorderedQuizzes?.map((item: any) => (
                  <LmsCard card={item} type="quiz" key={item?.id} returnUrl />
                ))}
              </div>
              <div className="w-full flex justify-end items-center pr-2">
                <Pagination
                  className="mb-2 !mt-3"
                  current={currentPage}
                  pageSize={pageSize}
                  total={count}
                  showSizeChanger
                  showTotal={(total) => `${total} items`}
                  onChange={handlePagination}
                />
              </div>
            </>
          )}
        </div>
      )}
      {(!QuizData || QuizData?.pages?.length === 0) && (
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Quiz Found!" />
      )}
    </>
  );
}

export default QuizSection;
