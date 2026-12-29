import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import Courses from '../../components/Courses/Courses';
import Breadcrumbs from '../../components/Shared/Breadcrumb/Breadcrumb';

function CoursesIndex() {
  return (
    <Layout>
      <Head>
        <title>{`Courses - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="w-full h-full">
        {/* Dynamic Breadcrumb */}
        <Breadcrumbs />

        <div className="w-full h-[calc(100vh-160px)] ">
          <Courses />
        </div>
      </div>
    </Layout>
  );
}

export default CoursesIndex;
