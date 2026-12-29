import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import StudentFeedback from '../../components/StudentsFeedback/StudentsFeedback';
import LmsFooter from '../../components/Shared/LmsFooter/LmsFooter';
// import Breadcrumbs from '../../components/Shared/Breadcrumb/Breadcrumb';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Student Feedback - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="w-full h-full">
        {/* <Breadcrumbs /> */}
        <StudentFeedback />
        <LmsFooter />
      </div>
    </Layout>
  );
}

export default Index;
