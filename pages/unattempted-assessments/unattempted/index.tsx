import React from 'react';
import Head from 'next/head';
import Layout from '../../../components/Shared/Layout/Layout';
import UnCheckAssessment from '../../../components/DemoCourses/Assessments/UnCheckAssessment';

const index = () => (
  <Layout>
    <Head>
      <title>{`Attempt Assessment - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
    </Head>
    <div className="bg-white py-10 px-5 h-full w-full rounded-[10px] overflow-auto">
      <UnCheckAssessment />
    </div>
  </Layout>
  );

export default index;
