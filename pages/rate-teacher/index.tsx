import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import RateTeacher from '../../components/RateTeacher/RateTeacher';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Rate Teacher - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <RateTeacher />
    </Layout>
  );
}

export default Index;
