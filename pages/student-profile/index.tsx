import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import StudentDashboard from '../../components/StudentDashboard/StudentDashboard';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Dashboard - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <StudentDashboard />
    </Layout>
  );
}

export default Index;
