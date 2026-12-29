import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import Analytics from '../../components/Ananlytics/Analytics';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Reports - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <Analytics />
    </Layout>
  );
}

export default Index;
