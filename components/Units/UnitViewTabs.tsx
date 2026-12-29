/* eslint-disable no-underscore-dangle */
import {
  Col, Image, Row, Tabs, TabsProps,
} from 'antd';
import React from 'react';
import { unitWidgets } from '../../utils/DetailTabWidgets';
import DocumentList from '../GeneralInfo/DocumentList/DocumentList';

function UnitViewTabs({
 unitData,
  activeTab,
  setActiveTab,
}: { unitData: any;
  activeTab: string;
  setActiveTab: (key: string) => void;
}) {
  const widgets = unitWidgets({ data: unitData });

  const items: TabsProps['items'] = [
    {
      key: '1',
      label: "Unit Details",
      children: (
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
      ),
    },
    {
      key: '2',
      label: "Documents",
      children: <DocumentList documents={unitData?.Document} />,
    },
  ];
  return (
    <div className="mt-4 mb-8">
      <Tabs
        items={items}
        className="tabs_lms"
        activeKey={activeTab}
        onChange={setActiveTab}
      />
    </div>
  );
}

export default UnitViewTabs;
