import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import Activities from '../../components/Activity/Activity';
import Breadcrumbs from '../../components/Shared/Breadcrumb/Breadcrumb';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Activities - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="w-full h-full">
        <Breadcrumbs />
        <div className="w-full h-[calc(100vh-160px)]">
          <Activities />
        </div>
      </div>
    </Layout>
  );
}

export default Index;
