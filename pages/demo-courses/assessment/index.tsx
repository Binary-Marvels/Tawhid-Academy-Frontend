import React from 'react';
import Head from 'next/head';
import Layout from '../../../components/Shared/Layout/Layout';
import AssessmentView from '../../../components/DemoCourses/Assessments/AssessmentView';
import Breadcrumbs from '../../../components/Shared/Breadcrumb/Breadcrumb';

const index = () => (
  <Layout>
    <Head>
      <title>{`View Assessment - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
    </Head>
    <Breadcrumbs />
    <div className="bg-white py-6 px-5 w-full rounded-[10px] overflow-auto">
      <AssessmentView />
    </div>
  </Layout>
  );

export default index;
