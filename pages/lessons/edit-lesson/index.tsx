import React from 'react';
import Head from 'next/head';
import Layout from '../../../components/Shared/Layout/Layout';
import EditLesson from '../../../components/Lesson/EditLesson/EditLesson';
import Breadcrumbs from '../../../components/Shared/Breadcrumb/Breadcrumb';

const index = () => (
  <Layout>
    <Head>
      <title>{`Edit Lesson - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
    </Head>
    <div className="w-full ">
      {/* Dynamic Breadcrumb */}
      <Breadcrumbs />
    </div>

    <div className="w-full h-[calc(100vh-160px)]">
      <EditLesson />
    </div>
  </Layout>
);

export default index;
