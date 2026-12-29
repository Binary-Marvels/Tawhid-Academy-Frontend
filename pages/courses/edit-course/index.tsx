import React from 'react';
import Head from 'next/head';
import Layout from '../../../components/Shared/Layout/Layout';
import EditCourse from '../../../components/Courses/EditCourse';
import Breadcrumbs from '../../../components/Shared/Breadcrumb/Breadcrumb';

const index = () => (
  <Layout>
    <Head>
      <title>{`Edit Course - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
    </Head>

    <div className="w-full h-full">
      {/* Dynamic Breadcrumb */}
      <Breadcrumbs />

      {/* Main content area with fixed height like Subjects */}
      <div className="w-full h-[calc(100vh-160px)]">
        <EditCourse />
      </div>
    </div>
  </Layout>
);

export default index;
