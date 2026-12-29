import React from 'react';
// import { Col, message, Row } from 'antd';
import Head from 'next/head';
// import { useQuery } from 'react-query';
// import Link from 'next/link';
import { Button } from 'antd';
import Layout from '../../components/Shared/Layout/Layout';
// import Statuses from '../../components/Graphs/Statuses/Statuses';
// import ColumnGraphs from '../../components/Graphs/ColumnGraphs/ColumnGraphs';
// import RadialBarChart from '../../components/Graphs/RadialGraph/RadialGraph';
// import CompletedClasses from '../../components/Graphs/CompletedClasses/CompletedClasses';
// import GraphsCard from '../../components/Graphs/GraphsCard/GraphsCard';
// import CountriesChart from '../../components/Graphs/CountriesChart/CountriesChart';
// import StatusChart from '../../components/Graphs/StatusChart/StatusChart';
// import { activeUsers } from '../../services/graph';

function Index() {
  // const { data } = useQuery(
  //   ['active-users'],
  //   () => activeUsers({ isDashboard: false }),
  //   {
  //     onError: (err: any) => {
  //       message.error(err?.response?.data?.message);
  //     },
  //   },
  // );

  return (
    <Layout>
      <Head>
        <title>{`Graphs - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      {/* <div className="w-full h-full ">
        <Row className="">
          <Col
            xs={24}
            sm={24}
            md={24}
            lg={12}
            xl={8}
            xxl={8}
            className="px-[10px] pb-[20px]"
          >
            <Row gutter={[20, 20]} className="mb-[20px]">
              <Col lg={12} md={12} sm={12} xs={24}>
                <GraphsCard
                  title="Students"
                  count={data?.counts?.students}
                  backgroundColor="#29CC39"
                />
              </Col>
              <Col lg={12} md={12} sm={12} xs={24}>
                <GraphsCard
                  title="Teachers"
                  count={data?.counts?.teachers}
                  backgroundColor="#8833FF"
                />
              </Col>
            </Row>
            <Row gutter={[20, 20]}>
              <Col lg={12} md={12} sm={12} xs={24}>
                <GraphsCard
                  title="Other Users"
                  count={data?.counts?.otherusers}
                  backgroundColor="#3361FF"
                />
              </Col>
              <Col lg={12} md={12} sm={12} xs={24}>
                <CompletedClasses />
              </Col>
            </Row>
          </Col>
          <Col
            xs={24}
            sm={12}
            md={12}
            lg={12}
            xl={8}
            xxl={8}
            className=" px-[10px] pb-[20px] h-full"
          >
            <StatusChart />
          </Col>
          <Col
            xs={24}
            sm={12}
            md={12}
            lg={12}
            xl={8}
            xxl={8}
            className="px-[10px] pb-[20px] h-full"
          >
            <CountriesChart />
          </Col>
        </Row>
        <Row>
          <Col
            xs={24}
            sm={24}
            md={24}
            lg={12}
            xl={8}
            xxl={8}
            className="px-[10px] pb-[20px]"
          >
            <ColumnGraphs />
          </Col>
          <Col
            xs={24}
            sm={12}
            md={12}
            lg={12}
            xl={8}
            xxl={8}
            className="px-[10px] pb-[20px]"
          >
            <Statuses />
          </Col>
          <Col
            xs={24}
            sm={12}
            md={12}
            lg={12}
            xl={8}
            xxl={8}
            className="px-[10px] pb-[20px]"
          >
            <RadialBarChart />
          </Col>
        </Row>
      </div> */}
      <div className="flex flex-col items-center justify-center h-full text-center">
        <h2 className="text-2xl font-semibold text-gray-700 mb-2">No Content</h2>
        <p className="text-gray-500 mb-4">There is currently no data available on this page.</p>
        <Button href="/dashboard" type="primary" className="!px-4 !py-2">
          Go to Dashboard
        </Button>
      </div>
    </Layout>
  );
}

export default Index;
