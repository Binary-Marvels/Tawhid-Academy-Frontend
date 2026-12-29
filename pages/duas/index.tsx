import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import Dua from '../../components/Dua/Dua';
import Breadcrumbs from '../../components/Shared/Breadcrumb/Breadcrumb';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Dua's - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="w-full h-full">
        <Breadcrumbs />
        <div className="w-full h-[calc(100vh-160px)]">
          <Dua />
        </div>
      </div>
    </Layout>
  );
}

export default Index;
