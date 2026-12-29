import React from 'react';
import Head from 'next/head';
import Layout from '../../../components/Shared/Layout/Layout';
import AddDua from '../../../components/Dua/AddDua/AddDua';
import Breadcrumbs from '../../../components/Shared/Breadcrumb/Breadcrumb';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Add Dua - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="w-full">
        <Breadcrumbs />
      </div>
      <div className="w-full h-[calc(100vh-160px)]">
        <AddDua />
      </div>
    </Layout>
  );
}

export default Index;
