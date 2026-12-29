import React from 'react';
import Head from 'next/head';
import Layout from '../../../components/Shared/Layout/Layout';
import Breadcrumbs from '../../../components/Shared/Breadcrumb/Breadcrumb';
import TeacherSession from '../../../components/GeneralInfo/TeacherSession/TeacherSession';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Teacher sesson - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="h-[calc(100vh-120px)] w-full">
        {/* Dynamic Breadcrumb */}
        <Breadcrumbs />
        <div className="w-full h-full">
          <TeacherSession />
        </div>
      </div>
    </Layout>
  );
}

export default Index;
