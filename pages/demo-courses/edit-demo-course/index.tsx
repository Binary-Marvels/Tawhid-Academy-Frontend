import React from 'react';
import Head from 'next/head';
import Layout from '../../../components/Shared/Layout/Layout';
import Breadcrumbs from '../../../components/Shared/Breadcrumb/Breadcrumb';
import EditDemoCourse from '../../../components/DemoCourses/EditDemoCourse';

const index = () => (
  <Layout>
    <Head>
      <title>{`Edit Demo Course - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
    </Head>

    <div className="w-full h-full">
      {/* Dynamic Breadcrumb */}
      <Breadcrumbs />

      {/* Main content area with fixed height like Subjects */}
      <div className="w-full h-[calc(100vh-120px)]">
        <EditDemoCourse />
      </div>
    </div>
  </Layout>
);

export default index;
