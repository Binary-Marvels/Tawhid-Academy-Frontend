import React from 'react';
import Head from 'next/head';
import Layout from '../../../components/Shared/Layout/Layout';
import Breadcrumbs from '../../../components/Shared/Breadcrumb/Breadcrumb';
import AddDemoCourse from '../../../components/DemoCourses/AddDemoCourse';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Add Demo Course - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="w-full ">
        {/* Dynamic Breadcrumb */}
        <Breadcrumbs />
      </div>

      <div className="w-full h-[calc(100vh-120px)]">
        <AddDemoCourse />
      </div>
    </Layout>
  );
}

export default Index;
