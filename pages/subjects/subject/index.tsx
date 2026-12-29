/* eslint-disable react/jsx-no-useless-fragment */
/* eslint-disable no-restricted-globals */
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
import { getSubjectById } from '../../../services/subjects';
import HeaderDetail from '../../../components/Shared/HeaderDetail/HeaderDetail';
import ContentSection from '../../../components/Shared/ContentSection/ContentSection';
import TeacherAssigned from '../../../components/Shared/TeacherAssigned/TeacherAssigned';
import LmsCard from '../../../components/Shared/LmsCard/LmsCard';
import LmsDetailsTabs from '../../../components/Shared/LmsDetailsTabs/LmsDetailsTabs';
import { generateSubjectWidgets } from '../../../utils/DetailTabWidgets';
import { courseSequence, getCourses } from '../../../services/courses';
import Breadcrumbs from '../../../components/Shared/Breadcrumb/Breadcrumb';
import LmsList from '../../../components/Shared/LmsList/LmsList';

function Index() {
  const router = useRouter();
  const { id }: any = router.query;
  const [pageSize, setPageSize] = useState<number>(10);
  const [take, setTake] = useState<number>(10);
  const [skip, setSkip] = useState<number>(0);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [courses, setCourses] = useState<any[]>([]);
  const urlParams = new URLSearchParams(window.location.search);
  const [currentView, setCurrentView] = useState<string | null>(urlParams.get('view'));
  const raw = localStorage.getItem('toheeda-academy') as any;
  const parsedDataUser = JSON.parse(raw);
  const userRole = parsedDataUser?.User?.role;
  const [calWidth, setCalWidth] = useState<number>(100);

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
    ['getSubjectById', id],
    () => getSubjectById({ id: Number(id) }),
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
    data: getCoursesData,
    isLoading: getCoursesIsLoading,
    refetch,
  } = useInfiniteQuery(
    ['get-courses', skip, pageSize, currentView],
    () => getCourses({
        skip,
        take,
        selectedSubjectId: Number(id),
        pagination: currentView === 'card-view' ? 'true' : 'false',
        // createdBy: 'USER',
      }),
    {
      select: (res: InfiniteData<any>) => ({
        pages: res?.pages?.map((val) => val?.courses)?.flat(),
        pageParams: res?.pages[0]?.count,
      }),
      getNextPageParam: (lastPage) => lastPage.nextFrom,
      refetchOnWindowFocus: false,
      enabled: !!id,
    },
  );

  useEffect(() => {
    if (getCoursesData?.pages) {
      setCourses(getCoursesData.pages);
    }
  }, [getCoursesData]);

  const subjectWidgetData: any = {
    course: data?.subject?._count?.Course,
    ...(userRole !== 'STUDENT' && {
    teacher: data?.subject?._count?.Teacher ?? 0,
    student: data?.subject?._count?.Student ?? 0,
  }),
    type: data?.subject?.type,
  };

  const widgets = generateSubjectWidgets(subjectWidgetData);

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

  const handleViewChange = (view: string) => {
    setCurrentView(view);
    urlParams.set('view', view);
    const newUrl = `${window.location.pathname}?${urlParams.toString()}`;
    history.pushState({}, '', newUrl);
  };

  const count: any = getCoursesData?.pageParams
    ? getCoursesData?.pageParams
    : getCoursesData?.pages?.length;

  const { mutate, isLoading: mutateIsLoading } = useMutation(courseSequence, {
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

    const reordered = [...courses];
    const [removed] = reordered.splice(result?.source?.index, 1);
    reordered.splice(result?.destination?.index, 0, removed);

    // Add sequence based on new order (1-based index)
    const reorderedWithSequence = reordered?.map((course, index) => ({
      ...course,
      sequence: index + 1,
    }));

    setCourses(reorderedWithSequence);

    // Build the payload: sequences with unitId and sequenceNumber
    const sequences = reorderedWithSequence?.flatMap((course) => ({
      courseId: course?.id, // default or fetched
      subjectId: Number(id),
      sequenceNumber: course?.sequence,
    }));

    mutate({ sequences });
  };

  return (
    <Layout>
      <Spin spinning={isLoading || mutateIsLoading}>
        <div id="divWidth" className="w-full h-full overflow-hidden">
          <Breadcrumbs />
          <HeaderDetail id={id} title="Subject" />
          <div className="p-[30px] mobile:p-[15px] bg-white rounded-b-[15px] h-[calc(100vh-225px)] overflow-auto">
            <ContentSection
              image={
                data?.subject?.Illustration?.url
                  ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/${data?.subject?.Illustration?.url}`
                  : '/assets/images/dummy.jpg'
              }
              title={data?.subject?.title}
              description={data?.subject?.descriptions}
              createdAt={data?.subject?.createdAt}
              updatedAt={data?.subject?.updatedAt}
              createdBy={data?.subject?.CreatedBy?.name}
            />
            <LmsDetailsTabs tab1Title="Details" widgets={widgets} />
            <div className="flex justify-between items-start my-8">
              <div className="flex flex-col gap-2 juststify-start items-start">
                <p className="text-text_color text-[16px] font-[600] leading-[20px]">
                  Courses (
                  {data?.subject?._count?.Course}
                  )
                </p>
              </div>
              {(userRole === 'ADMIN' || userRole === 'LMS_MANAGER') && (
                <div className="flex gap-x-4 items-center">
                  <Button
                    icon={<PlusOutlined />}
                    className="w-[140px] h-[32px] border-[2px] py-[10px] px-[20px] rounded-[20px] flex items-center justify-center gap-3 !bg-primary_color hover:!bg-primary_color !text-white font-[900] text-[12px] !border-primary_color hover:bg-none"
                    onClick={() => router.push({
                        pathname: '/courses/add-course',
                        query: {
                          id: data?.subject?.id,
                          subjectId: data?.subject?.id,
                          subjectName: data?.subject?.title,
                          returnUrl: router.asPath,
                        },
                      })}
                  >
                    Add Course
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
            <div className="flex justify-center items-center w-full">
              <Spin
                spinning={getCoursesIsLoading}
                className="w-full h-full flex items-center justify-center"
              >
                {courses?.length > 0 ? (
                  <>
                    {(userRole === 'TEACHER' || userRole === 'STUDENT') ? (
                      <>
                        {courses?.map((item: any) => (
                          <div key={item?.id} className="my-2">
                            <LmsList card={item} type="courses" returnUrl />
                          </div>
                        ))}
                        <div className="w-full flex justify-end items-center pr-2 mt-6">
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
                            <Droppable droppableId="course-list">
                              {(provided: any) => (
                                <div
                                  className="flex flex-col gap-[5px] w-full"
                                  {...provided?.droppableProps}
                                  ref={provided?.innerRef}
                                >
                                  {courses.map((item, index) => (
                                    <Draggable
                                      key={item?.id?.toString()}
                                      draggableId={item?.id?.toString()}
                                      index={index}
                                    >
                                      {(draggableProvided: any) => (
                                        <div
                                          ref={draggableProvided?.innerRef}
                                          {...draggableProvided?.draggableProps}
                                          {...draggableProvided?.dragHandleProps}
                                        >
                                          <LmsList card={item} type="courses" returnUrl />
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
                              {courses?.map((item: any) => (
                                <LmsCard card={item} type="courses" key={item?.id} returnUrl />
                              ))}
                            </div>
                            <div className="w-full flex justify-end items-center pr-2 mt-6">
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
                  </>
                ) : (
                  <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Courses" />
                )}
              </Spin>
            </div>
            {(userRole === 'ADMIN' || userRole === 'LMS_MANAGER') && <TeacherAssigned subjectId={id} />}
          </div>
        </div>
      </Spin>
    </Layout>
  );
}

export default Index;
