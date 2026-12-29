/* eslint-disable no-restricted-syntax */
import React, { useState } from 'react';
import { Collapse, Image } from 'antd';
import Head from 'next/head';
import StatTable from '../../components/SummaryPage/StatTable/StatTable';
import Layout from '../../components/Shared/Layout/Layout';
import FilterCard from '../../components/Shared/FilterCard/FilterCard';
import SummaryTableFilters from '../../components/SummaryPage/SummaryTableFilter/SummaryTableFilters';
import SummaryTable from '../../components/SummaryPage/SummaryTable/SummaryTable';
import useWindowSize from '../../hooks/windowDimensions';

function Index() {
  const [selectedTeachers, setSelectedTeachers] = useState<string[] | null>([]);
  const [calheight, setCalHeight] = useState<number>(100);
  const divHeight = document.getElementById('divHeight');
  const { width } = useWindowSize();

  if (divHeight instanceof Element) {
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { height } = entry.contentRect;
        setCalHeight(height);
      }
    });

    resizeObserver.observe(divHeight);
  }

  const items = [
    {
      key: '1',
      label: 'Filter',
      children: <FilterCard xs={12} sm={8} md={6} lg={6} xl={4} xxl={2} />,
    },
    {
      key: '2',
      label: 'Stats',
      children: <StatTable />,
    },
  ];

  return (
    <Layout>
      <Head>
        <title>{`Summary - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="h-[calc(100vh-85px)] overflow-y-hidden pl-[10px]">
        <div
          id="divHeight"
          style={{ borderTopLeftRadius: '21px', borderTopRightRadius: '21px' }}
          className="flex justify-center items-center w-full pt-[20px] bg-white overflow-hidden"
        >
          <SummaryTableFilters
            selectedTeachers={selectedTeachers}
            setSelectedTeachers={setSelectedTeachers}
          />
        </div>
        <div
          style={width >= 470 ? { height: `calc(100vh - ${calheight + 90}px)` } : { height: `calc(100vh - ${calheight + 105}px)` }}
          className="overflow-auto"
        >
          <Collapse
            style={{ width: '100%', backgroundColor: 'white' }}
            items={items}
            // eslint-disable-next-line react/no-unstable-nested-components
            expandIcon={({ isActive }) => (
              <Image
                alt=""
                preview={false}
                src={
                  isActive
                    ? 'assets/icons/arrowDown.svg'
                    : 'assets/icons/arrowRight.svg'
                }
                height={20}
                width={20}
              />
            )}
            expandIconPosition="end"
            className="bg-[#F7F8FA] text-[18px] font-[500]"
          />

          <SummaryTable calheight={calheight} />
        </div>
      </div>
    </Layout>
  );
}

export default Index;
