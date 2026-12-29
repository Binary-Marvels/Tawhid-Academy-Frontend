import React from 'react';
import Head from 'next/head';
import Layout from '../../../components/Shared/Layout/Layout';
import ViewKalma from '../../../components/Kalma/ViewKalma/ViewKalma';
import Breadcrumbs from '../../../components/Shared/Breadcrumb/Breadcrumb';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`View Kalma - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="w-full">
        <Breadcrumbs />
      </div>
      <div className="w-full h-[calc(100vh-160px)] px-6 pb-4">
        <ViewKalma />
      </div>
    </Layout>
  );
}

export default Index;
