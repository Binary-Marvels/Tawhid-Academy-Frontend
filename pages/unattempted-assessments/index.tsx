import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import UnAttemptedAssessments from '../../components/DemoCourses/Assessments/UnAttemptedAssessments';

const index = () => (
  <Layout>
    <Head>
      <title>{`Un Attempted Assessments - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
    </Head>
    <UnAttemptedAssessments />
  </Layout>
  );

export default index;
