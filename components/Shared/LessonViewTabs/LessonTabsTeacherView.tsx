/* eslint-disable react/require-default-props */
/* eslint-disable no-restricted-globals */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable no-underscore-dangle */
import {
 Col, Empty, Image, Row, Tabs, TabsProps,
} from 'antd';
import React from 'react';
import { generateTeacherViewLessonWidgets } from '../../../utils/DetailTabWidgets';
import DocumentList from '../../GeneralInfo/DocumentList/DocumentList';
import VideoSection from '../../GeneralInfo/VideoSection/VideoSection';
import TeacherNotes from '../../GeneralInfo/TeacherNotes/TeacherNotes';
import SlideDeck from '../../GeneralInfo/SlideDeck/SlideDeck';
import LessonStudentsProgressList from '../../GeneralInfo/LessonStudentList/LessonStudentList';
import LessonCoursesTeacherView from '../../Lesson/LessonCoursesTeacherView/LessonCoursesTeacherView';
import ActivityCard from '../../Activity/ActivityCard/ActivityCard';

function LessonTabsTeacherView({ lessonData }: { lessonData: any }) {
  const widgetData: any = {
    timeDuration: lessonData?.data?.timeDuration || 0,
    documentCount: lessonData?.data?._count?.Document,
    studentNotesCount: lessonData?.data?._count?.StudentNotes,
    quizCount: lessonData?.data?._count?.Quiz,
    unitCount: lessonData?.data?._count?.Unit,
    difficulty: lessonData?.data?.difficulty,
    level: lessonData?.data?.level || 0,
    activities: lessonData?.data?._count?.ActivitySequence,
  };

  const lessonActivity = lessonData?.data?.ActivitySequence;

  const widgets = generateTeacherViewLessonWidgets(widgetData);
  const items: TabsProps['items'] = [
    {
      key: '1',
      label: 'Details',
      children: (
        <>
          <Row gutter={[12, 12]}>
            {widgets?.map((item: any) => (
              <Col xxl={6} xl={6} lg={6} md={8} sm={8} xs={12} key={item?.id}>
                <div className="flex items-center gap-2">
                  <Image
                    src={item?.image}
                    alt=""
                    preview={false}
                    className="!h-[25px] !w-[25px] rounded-[5px]"
                  />
                  <h3
                    className="text-[#575759] text-[14px] font-normal"
                    // eslint-disable-next-line react/no-danger
                    dangerouslySetInnerHTML={{
                      __html: item?.title
                        ?.toLowerCase()
                        .replace(/\b\w/g, (char: string) => char.toUpperCase()),
                    }}
                  />
                </div>
              </Col>
            ))}
          </Row>
          <LessonCoursesTeacherView />
        </>
      ),
    },
    {
      key: '2',
      label: 'Teacher Notes',
      children: <TeacherNotes content={lessonData?.data?.teacherNotes} />,
    },
    {
      key: '3',
      label: 'Student Resources',
      children: <DocumentList documents={lessonData?.data?.StudentNotes} />,
    },
    {
      key: '4',
      label: 'Slide Deck',
      children:
        (lessonData?.data?.slideDeck && lessonData?.data?.slideDeck)
        || (lessonData?.data?.Slides?.url && lessonData?.data?.Slides?.url) !== undefined ? (
          <>
            <SlideDeck
              // mimeType={lessonData?.data?.Slides?.mimeType}
              slideDeckUrl={
                lessonData?.data?.slideDeck
                  ? lessonData?.data?.slideDeck
                  : `${process.env.NEXT_PUBLIC_BACKEND_URL}/${lessonData?.data?.Slides?.url}`
              }
              noOfSlides={lessonData?.data?.noOfSlides}
            />
            <LessonStudentsProgressList />
          </>
        ) : (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Slide Deck Found!" />
        ),
    },
    {
      key: '5',
      label: 'Video',
      children: <VideoSection videoUrl={lessonData?.data?.LessonVideo?.url} />,
    },
    {
      key: 'activities',
      label: 'Activities',
      children: (
        <div className="p-4 min-h-[calc(100vh-618px)]">
          <div className="flex w-full h-full justify-start items-start flex-wrap gap-[20px]">
            {lessonActivity?.map((item: any) => (
              <ActivityCard card={item?.Activity} key={item.id} />
            ))}
          </div>
        </div>
      ),
    },
    {
      key: '6',
      label: 'Documents',
      children: <DocumentList documents={lessonData?.data?.Document} />,
    },
  ];
  return (
    <div className="mt-4 mb-8">
      <Tabs defaultActiveKey="1" items={items} className="tabs_lms" />
    </div>
  );
}

export default LessonTabsTeacherView;
