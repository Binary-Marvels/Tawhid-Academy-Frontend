import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import Lessons from '../../components/Lesson/Lesson';
import Breadcrumbs from '../../components/Shared/Breadcrumb/Breadcrumb';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Lessons - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="w-full h-full">
        {/* Dynamic Breadcrumb */}
        <Breadcrumbs />

        <div className="w-full h-[calc(100vh-160px)] ">
          <Lessons />
        </div>
      </div>
    </Layout>
  );
}

export default Index;
