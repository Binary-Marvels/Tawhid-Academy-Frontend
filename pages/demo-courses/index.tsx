import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import Breadcrumbs from '../../components/Shared/Breadcrumb/Breadcrumb';
import DemoCourses from '../../components/DemoCourses/DemoCourses';

function CoursesIndex() {
  return (
    <Layout>
      <Head>
        <title>{`Demo Courses - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="w-full h-full">
        {/* Dynamic Breadcrumb */}
        <Breadcrumbs />

        <div className="w-full h-[calc(100vh-120px)] ">
          <DemoCourses />
        </div>
      </div>
    </Layout>
  );
}

export default CoursesIndex;
