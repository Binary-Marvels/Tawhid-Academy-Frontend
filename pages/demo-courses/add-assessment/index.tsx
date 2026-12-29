import React from 'react';
import Head from 'next/head';
import Layout from '../../../components/Shared/Layout/Layout';
import AddAssessment from '../../../components/DemoCourses/Assessments/AddAssessment';

const index = () => (
  <Layout>
    <Head>
      <title>{`Add Assessments - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
    </Head>
    <AddAssessment />
  </Layout>
  );

export default index;
