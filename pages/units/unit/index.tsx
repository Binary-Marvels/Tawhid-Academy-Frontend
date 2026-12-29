/* eslint-disable react/jsx-no-useless-fragment */
/* eslint-disable no-restricted-globals */
/* eslint-disable no-nested-ternary */
/* eslint-disable consistent-return */
/* eslint-disable no-underscore-dangle */
import { useRouter } from 'next/router';
import React, { useEffect, useState } from 'react';
import {
 Button, Spin, message, Pagination, Empty, Image,
} from 'antd';
import {
 InfiniteData, useInfiniteQuery, useMutation, useQuery,
} from 'react-query';
import { PlusOutlined } from '@ant-design/icons';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import Layout from '../../../components/Shared/Layout/Layout';
import { getUnit } from '../../../services/units';
import HeaderDetail from '../../../components/Shared/HeaderDetail/HeaderDetail';
import ContentSection from '../../../components/Shared/ContentSection/ContentSection';
import LmsCard from '../../../components/Shared/LmsCard/LmsCard';
import { getLessons, lessonSequence } from '../../../services/lesson';
import UnitViewTabs from '../../../components/Units/UnitViewTabs';
import Breadcrumbs from '../../../components/Shared/Breadcrumb/Breadcrumb';
import LmsList from '../../../components/Shared/LmsList/LmsList';
import UnitStudentList from '../../../components/Shared/UnitStudentList/UnitStudentList';

function Index() {
  const router = useRouter();
  const { id } = router.query;
  const raw = localStorage.getItem('toheeda-academy') as any;
  const parsedDataUser = JSON.parse(raw);
  const userRole = parsedDataUser?.User?.role;
  const [reorderedLessons, setReorderedLessons] = useState<any[]>([]);
  const [pageSize, setPageSize] = useState<number>(10);
  const [take, setTake] = useState<number>(10);
  const [skip, setSkip] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const urlParams = new URLSearchParams(window.location.search);
  const [currentView, setCurrentView] = useState<string | null>(urlParams.get('view'));
  const [calWidth, setCalWidth] = useState<number>(100);
  const [activeTab, setActiveTab] = useState('1');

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

  const { data, isLoading } = useQuery(['get-unit-by-id', id], () => getUnit({ id: Number(id) }), {
    onError: (err: any) => {
      message.error(err?.response?.data?.message);
    },
    enabled: !!id,
    refetchOnWindowFocus: false,
  });

  // const unitIdList = id ? (Array.isArray(id) ? id : [id]) : undefined;
  const {
    data: LessonsData,
    isLoading: LessonsLoading,
    refetch,
  } = useInfiniteQuery(
    ['get-lesson-by-unitId', id, take, skip, currentView],
    () => getLessons({
        unitId: Array.isArray(id) ? id[0] : id,
        take,
        skip,
        pagination: currentView === 'card-view' ? 'true' : 'false',
      }),
    {
      onError: (err: any) => {
        message.error(err?.response?.data?.message);
      },
      select: (res: InfiniteData<any>) => ({
        pages: res?.pages?.map((val) => val?.data)?.flat(),
        pageParams: res?.pages[0]?.count,
      }),
      enabled: !!id,
      refetchOnWindowFocus: false,
    },
  );

  useEffect(() => {
    if (LessonsData?.pages) {
      setReorderedLessons(LessonsData.pages);
    }
  }, [LessonsData]);

  const handlePagination = (page: number, size: number) => {
    setSkip(size * (page - 1));
    setTake(size);
    setCurrentPage(page);
    setPageSize(size);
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

  const count: any = LessonsData?.pageParams ? LessonsData?.pageParams : LessonsData?.pages?.length;

  const handleViewChange = (view: string) => {
    setCurrentView(view);
    urlParams.set('view', view);
    const newUrl = `${window.location.pathname}?${urlParams.toString()}`;
    history.pushState({}, '', newUrl);
  };

  const { mutate, isLoading: mutateIsLoading } = useMutation(lessonSequence, {
    onSuccess: (res: any) => {
      refetch();
      message.success(res?.message);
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

  const handleDragEnd = (result: any) => {
    if (!result?.destination) return;

    const reordered = [...reorderedLessons];
    const [removed] = reordered.splice(result?.source?.index, 1);
    reordered.splice(result?.destination?.index, 0, removed);

    const reorderedWithSequence = reordered?.map((lesson, index) => ({
      ...lesson,
      sequence: index + 1,
    }));

    setReorderedLessons(reorderedWithSequence);

    // Build the payload: sequences with unitId and sequenceNumber
    const sequences = reorderedWithSequence?.flatMap((lesson) => ({
      lessonId: lesson?.id, // default or fetched
      unitId: Number(id),
      sequenceNumber: lesson?.sequence,
    }));

    mutate({ sequences });
  };

  return (
    <Layout>
      <Spin spinning={isLoading || mutateIsLoading}>
        <div id="divWidth" className="w-full h-full overflow-hidden">
          <Breadcrumbs />
          <HeaderDetail id={id} title="Unit" />

          <div className="p-[30px] mobile:p-[15px] bg-[#FFFFFF] rounded-b-[15px] h-[calc(100vh-225px)] overflow-auto">
            <ContentSection
              image={
                data?.data?.Illustration?.url
                  ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/${data?.data?.Illustration?.url}`
                  : '/assets/images/dummy.jpg'
              }
              title={data?.data?.title}
              description={data?.data?.description}
              createdAt={data?.data?.createdAt}
              createdBy={data?.data?.CreatedBy?.name}
              updatedAt={data?.data?.updatedAt}
            />

            <UnitViewTabs unitData={data?.data} activeTab={activeTab} setActiveTab={setActiveTab} />
            {activeTab === '1' && (
              <div className="justify-between flex items-center my-8">
                <div className="flex flex-col gap-2 juststify-start items-start">
                  <p className="text-text_color text-[16px] font-[600] leading-[20px]">
                    Lessons (
                    {data?.data?._count?.Lesson}
                    )
                  </p>
                </div>
                {(userRole === 'ADMIN' || userRole === 'LMS_MANAGER') && (
                  <div className="flex gap-x-4 items-center">
                    <Button
                      icon={<PlusOutlined />}
                      className="w-[140px] h-[32px] border-[2px] py-[10px] px-[20px] rounded-[20px] flex items-center justify-center gap-3 !bg-primary_color !text-white font-[900] text-[12px] !border-primary_color hover:!bg-primary_color"
                      onClick={() => {
                        router.push({
                          pathname: '/lessons/add-lesson',
                          query: {
                            id: data?.data?.id,
                            unitName: data?.data?.title,
                            returnUrl: router.asPath,
                          },
                        });
                      }}
                    >
                      Add Lesson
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
            )}

            {LessonsLoading ? (
              <Spin spinning />
            ) : activeTab === '1' ? (
              <div>
                {reorderedLessons && reorderedLessons?.length > 0 ? (
                  <div className="min-h-full">
                    {userRole === 'TEACHER' || userRole === 'STUDENT' ? (
                      <>
                        {reorderedLessons?.map((item) => (
                          <div key={item?.id} className="my-2">
                            <LmsList card={item} type="lesson" returnUrl />
                          </div>
                        ))}
                        <div className="w-full flex justify-end items-center">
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
                    ) : (
                      <>
                        {currentView === 'list-view' ? (
                          <DragDropContext onDragEnd={handleDragEnd}>
                            <Droppable droppableId="lesson-list">
                              {(provided: any) => (
                                <div
                                  ref={provided?.innerRef}
                                  {...provided?.droppableProps}
                                  className="flex flex-col gap-[5px] w-full"
                                >
                                  {reorderedLessons?.map((item, index) => (
                                    <Draggable
                                      key={item?.id}
                                      draggableId={item?.id?.toString()}
                                      index={index}
                                    >
                                      {(draggableProvided: any) => (
                                        <div
                                          ref={draggableProvided?.innerRef}
                                          {...draggableProvided?.draggableProps}
                                          {...draggableProvided?.dragHandleProps}
                                        >
                                          <LmsList card={item} type="lesson" returnUrl />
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
                              {reorderedLessons?.map((item) => (
                                <LmsCard card={item} type="lesson" key={item.id} returnUrl />
                              ))}
                            </div>
                            <div className="w-full flex justify-end items-center">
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
                      </>
                    )}
                  </div>
                ) : (
                  <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Lesson Found!" />
                )}
              </div>
            ) : (
              ''
            )}
            {userRole === 'TEACHER' && activeTab === '1' && <UnitStudentList />}
          </div>
        </div>
      </Spin>
    </Layout>
  );
}

export default Index;
