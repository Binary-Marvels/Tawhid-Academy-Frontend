import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import AttemptedAssessments from '../../components/DemoCourses/Assessments/AttemptedAssessments';

const index = () => (
  <Layout>
    <Head>
      <title>{`Attempted Assessments - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
    </Head>
    <AttemptedAssessments />
  </Layout>
  );

export default index;
