import React from 'react';
import Head from 'next/head';
import Layout from '../../../components/Shared/Layout/Layout';
import EditAssessment from '../../../components/DemoCourses/Assessments/EditAssessment';

const index = () => (
  <Layout>
    <Head>
      <title>{`Add Assessments - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
    </Head>
    <EditAssessment />
  </Layout>
  );

export default index;
