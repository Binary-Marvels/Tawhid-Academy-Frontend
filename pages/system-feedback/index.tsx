import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import SystemFeedback from '../../components/SystemFeedback/SystemFeedback';

const index = () => (
  <Layout>
    <Head>
      <title>{`System Feedback - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
    </Head>
    <div className="w-full h-full">
      <div className="w-full h-[calc(100vh-160px)]">
        <SystemFeedback />
      </div>
    </div>
  </Layout>
  );

export default index;
