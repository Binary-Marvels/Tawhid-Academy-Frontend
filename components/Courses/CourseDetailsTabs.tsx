/* eslint-disable react/require-default-props */
import {
  Col, Image, Row, Tabs, TabsProps,
} from 'antd';
import React from 'react';
import DocumentList from '../GeneralInfo/DocumentList/DocumentList';
import StudentList from './StudentList';

function CourseDetailsTabs({
  widgets,
  data,
  activeTab,
  setActiveTab,
  userRole,
}: {
  widgets: any;
  data: any;
  activeTab: string;
  setActiveTab: (key: string) => void;
  userRole:string
}) {
  const items: TabsProps['items'] = [
    {
      key: '1',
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
      key: '2',
      label: 'Document',
      children: <DocumentList documents={data?.course?.Document} />,
    },
  ...(userRole === 'ADMIN' || userRole === 'LMS_MANAGER'
    ? [
        {
          key: '3',
          label: 'Students',
          children: <StudentList />,
        },
      ]
    : []),
  ];

  return (
    <div className="mt-4  mb-8 ">
      <Tabs
        activeKey={activeTab}
        onChange={setActiveTab}
        items={items}
        className="tabs_lms"
      />
    </div>
  );
}

export default CourseDetailsTabs;
