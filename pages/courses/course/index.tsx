/* eslint-disable react/jsx-no-useless-fragment */
/* eslint-disable no-restricted-globals */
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
import { getCourseById } from '../../../services/courses';
 import HeaderDetail from '../../../components/Shared/HeaderDetail/HeaderDetail';
import ContentSection from '../../../components/Shared/ContentSection/ContentSection';
import TeacherAssigned from '../../../components/Shared/TeacherAssigned/TeacherAssigned';
import LmsCard from '../../../components/Shared/LmsCard/LmsCard';
import { generateCourseWidgets } from '../../../utils/DetailTabWidgets';
import CourseDetailsTabs from '../../../components/Courses/CourseDetailsTabs';
import { getUnits, unitSequence } from '../../../services/units';
import Breadcrumbs from '../../../components/Shared/Breadcrumb/Breadcrumb';
import LmsList from '../../../components/Shared/LmsList/LmsList';
import StudentList from '../../../components/Shared/StudentList/StudentList';

function Index() {
  const router = useRouter();
  const { id }: any = router.query;
  const raw = localStorage.getItem('toheeda-academy') as any;
  const parsedDataUser = JSON.parse(raw);
  const userRole = parsedDataUser?.User?.role;
  const [pageSize, setPageSize] = useState<number>(10);
  const [take, setTake] = useState<number>(10);
  const [skip, setSkip] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [reorderedData, setReorderedData] = useState<any[]>([]);
  const urlParams = new URLSearchParams(window.location.search);
  const [currentView, setCurrentView] = useState<string | null>(urlParams.get('view'));
  const [calWidth, setCalWidth] = useState<number>(100);
  const [activeTab, setActiveTab] = useState('1');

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
  const { data, isLoading } = useQuery(
    ['getCourseById', id, skip, pageSize],
    () => getCourseById({ courseId: Number(id), skip, take }),
    {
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
    },
  );

  const {
    data: getUnitData,
    isLoading: getUnitIsLoading,
    refetch,
  } = useInfiniteQuery(
    ['getUnitsByCourseId', skip, pageSize, currentView],
    ({ pageParam = 0 }) => getUnits({
        skip: pageParam,
        take: 10,
        courseId: id,
        pagination: currentView === 'card-view' ? 'true' : 'false',
      }),
    {
      select: (res: InfiniteData<any>) => ({
        pages: res?.pages?.map((val) => val?.data)?.flat(),
        pageParams: res?.pages[0]?.count,
      }),
      refetchOnWindowFocus: false,
      getNextPageParam: (lastPage) => lastPage?.nextFrom,
      enabled: !!id,
    },
  );

  useEffect(() => {
    if (getUnitData?.pages) {
      setReorderedData(getUnitData.pages);
    }
  }, [getUnitData]);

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

  const courseWidgetData: any = {
    level: data?.course?.level ? `Level ${data?.course?.level}` : null,
    age: data?.course?.recAge ? data?.course?.recAge : 0,
    difficulty: data?.course?.difficulty,
    rating: data?.course?.difficultyRate,
    unit: data?.course?._count?.Unit,
    ...(userRole !== 'STUDENT' && { teacher: data?.course?._count?.Teacher }),
     ...(userRole !== 'STUDENT' && { enrollment: data?.course?._count?.Enrollment }),
    student: data?.course?._count?.Student,
    quizCount: data?.course?.quizzesCount,
  };

  const widgets = generateCourseWidgets(courseWidgetData);

  const count: any = getUnitData?.pageParams ? getUnitData?.pageParams : getUnitData?.pages?.length;

  const handleViewChange = (view: string) => {
    setCurrentView(view);
    urlParams.set('view', view);
    const newUrl = `${window.location.pathname}?${urlParams.toString()}`;
    history.pushState({}, '', newUrl);
  };

  const { mutate, isLoading: mutateIsLoading } = useMutation(unitSequence, {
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

    const reordered = [...reorderedData];
    const [removed] = reordered.splice(result?.source?.index, 1);
    reordered.splice(result?.destination?.index, 0, removed);

    const reorderedWithSequence = reordered?.map((unit, index) => ({
      ...unit,
      sequence: index + 1,
    }));

    setReorderedData(reorderedWithSequence);

    // Build the payload: sequences with unitId and sequenceNumber
    const sequences = reorderedWithSequence?.flatMap((unit) => ({
      unitId: unit?.id, // default or fetched
      courseId: Number(id),
      sequenceNumber: unit?.sequence,
    }));

    mutate({ sequences });
  };

  return (
    <Layout>
      <Spin spinning={isLoading || mutateIsLoading}>
        <div id="divWidth" className="w-full h-full overflow-hidden">
          <Breadcrumbs />
          <HeaderDetail id={id} title="Course" />

          <div className="p-[30px] mobile:p-[15px] bg-white rounded-b-[15px] h-[calc(100vh-225px)] overflow-auto">
            <ContentSection
              image={
                data?.course?.Illustration?.url
                  ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/${data?.course?.Illustration?.url}`
                  : '/assets/images/dummy.jpg'
              }
              title={data?.course?.title}
              description={data?.course?.description}
              createdBy={data?.course?.CreatedBy?.name}
              createdAt={data?.course?.createdAt}
              updatedAt={data?.course?.updatedAt}
            />

            <CourseDetailsTabs
              widgets={widgets}
              data={data}
              activeTab={activeTab}
              setActiveTab={setActiveTab}
              userRole={userRole}
            />

            {activeTab === '1' && (
              <div className="flex justify-between items-start my-8">
                <div className="flex flex-col gap-2 juststify-start items-start">
                  <p className="text-text_color text-[16px] font-[600] leading-[20px]">
                    Units (
                    {data?.course?._count?.Unit}
                    )
                  </p>
                </div>

                {(userRole === 'ADMIN' || userRole === 'LMS_MANAGER') && (
                  <div className="flex gap-x-4 items-center">
                    <Button
                      icon={<PlusOutlined />}
                      className="w-[140px] h-[32px] border-[2px] py-[10px] px-[20px] rounded-[20px] flex items-center justify-center gap-3 !bg-primary_color  !text-white font-[900] text-[12px] !border-primary_color hover:bg-none"
                      onClick={() => {
                        router.push({
                          pathname: '/units/add-unit',
                          query: {
                            courseId: data?.course?.id,
                            courseName: data?.course?.title,
                            returnUrl: router.asPath,
                          },
                        });
                      }}
                    >
                      Add Unit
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
                              preview={false}
                              alt="list"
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

            {activeTab === '1' && (
              <Spin spinning={getUnitIsLoading}>
                {reorderedData && reorderedData?.length > 0 ? (
                  <>
                    {(userRole === 'TEACHER' || userRole === 'STUDENT') ? (
                      <>
                        {reorderedData?.map((item: any) => (
                          <div key={item?.id} className="my-2">
                            <LmsList card={item} type="units" returnUrl />
                          </div>
                        ))}

                        <div className="w-full flex justify-end items-center pr-2 mt-[20px]">
                          <Pagination
                            className="mb-2"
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
                            <Droppable droppableId="unit-list">
                              {(provided: any) => (
                                <div
                                  {...provided?.droppableProps}
                                  ref={provided?.innerRef}
                                  className="flex flex-col gap-2"
                                >
                                  {reorderedData?.map((item: any, index: number) => (
                                    <Draggable
                                      key={item?.id}
                                      draggableId={item?.id?.toString()}
                                      index={index}
                                    >
                                      {(providedDraggable: any) => (
                                        <div
                                          ref={providedDraggable?.innerRef}
                                          {...providedDraggable?.draggableProps}
                                          {...providedDraggable?.dragHandleProps}
                                        >
                                          <LmsList card={item} type="units" returnUrl />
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
                            <div className="flex flex-wrap gap-[20px]">
                              {reorderedData?.map((item: any) => (
                                <LmsCard card={item} type="units" key={item?.id} returnUrl />
                              ))}
                            </div>

                            <div className="w-full flex justify-end items-center pr-2 mt-[20px]">
                              <Pagination
                                className="mb-2"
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
                  </>
                ) : (
                  <Empty description="No Units" />
                )}
              </Spin>
            )}

            {(userRole === 'ADMIN' || userRole === 'LMS_MANAGER') && <TeacherAssigned courseId={id} />}

            {activeTab === '1' && userRole === 'TEACHER' && <StudentList />}
          </div>
        </div>
      </Spin>
    </Layout>
  );
}

export default Index;
