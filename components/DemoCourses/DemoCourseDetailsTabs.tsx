/* eslint-disable max-len */
/* eslint-disable react/require-default-props */
import {
  Col, Empty, Image, Row, Tabs, TabsProps,
} from 'antd';
import React, { useState } from 'react';
import DocumentList from '../GeneralInfo/DocumentList/DocumentList';
import TeacherNotes from '../GeneralInfo/TeacherNotes/TeacherNotes';
import AssessmentsList from './AssessmentsList';
import SlideDeck from '../GeneralInfo/SlideDeck/SlideDeck';
import ActivityTabView from '../Activity/ActivityTabView/ActivityTabView';

function DemoCourseDetailsTabs({ widgets, data }: { widgets: any; data: any }) {
  const [activeTab, setActiveTab] = useState('course_details');

  const items: TabsProps['items'] = [
    {
      key: 'course_details',
      label: 'Course Details',
      children: (
        <Row gutter={[12, 12]} className="mb-[35px]">
          {widgets?.map((item: any) => (
            <Col xxl={6} xl={6} lg={6} md={8} sm={8} xs={12} key={item?.id}>
              <div className="flex items-center gap-2">
                <Image
                  src={item?.image}
                  alt=""
                  preview={false}
                  className="!h-[25px] !w-[25px] rounded-[5px] "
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
      ),
    },
    {
      key: 'document',
      label: 'Document',
      children: <DocumentList documents={data?.demoCourse?.Document} />,
    },
    {
      key: 'slide_deck',
      label: 'Slide Deck',
      children:
        (data?.demoCourse?.slideDeck && data?.demoCourse?.slideDeck)
          || (data?.demoCourse?.DemoCourseSlides?.url && data?.demoCourse?.DemoCourseSlides?.url)
          !== undefined ? (
            <SlideDeck
            // mimeType={data?.demoCourse?.DemoCourseSlides?.mimeType}
              slideDeckUrl={
              data?.demoCourse?.slideDeck
                ? data?.demoCourse?.slideDeck
                : `${process.env.NEXT_PUBLIC_BACKEND_URL}/${data?.demoCourse?.DemoCourseSlides?.url}`
              }
              noOfSlides={data?.demoCourse?.noOfSlides}
            />
        ) : (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Slide Deck Found!" />
        ),
    },
    {
      key: 'teacher_notes',
      label: 'Teacher Notes',
      children: <TeacherNotes content={data?.demoCourse?.teacherNotes} />,
    },
    {
      // the same activities a teacher sees in this demo's sessions: those linked to the demo course
      key: 'activities',
      label: 'Activities',
      children: (
        <ActivityTabView viewOnly demoCourseId={data?.demoCourse?.id} />
      ),
    },
    {
      key: 'assessments',
      label: 'Assessments',
      children: (
        <AssessmentsList
          demoCourseId={data?.demoCourse?.id}
          demoCourseName={data?.demoCourse?.title}
        />
      ),
    },
  ];

  return (
    <div className="mt-4 mb-8">
      <Tabs activeKey={activeTab} onChange={setActiveTab} items={items} className="tabs_lms" />
    </div>
  );
}

export default DemoCourseDetailsTabs;
