import React from 'react';
import Head from 'next/head';
import Layout from '../../../components/Shared/Layout/Layout';
import EditDua from '../../../components/Dua/EditDua/EditDua';
import Breadcrumbs from '../../../components/Shared/Breadcrumb/Breadcrumb';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Edit Dua - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="w-full">
        <Breadcrumbs />
      </div>
      <div className="w-full h-[calc(100vh-160px)]">
        <EditDua />
      </div>
    </Layout>
  );
}

export default Index;
