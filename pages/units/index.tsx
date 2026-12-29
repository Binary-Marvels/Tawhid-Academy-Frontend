import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import Units from '../../components/Units/Units';
import Breadcrumbs from '../../components/Shared/Breadcrumb/Breadcrumb';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Units - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="w-full h-full">
        {/* Dynamic Breadcrumb */}
        <Breadcrumbs />

        <div className="w-full h-[calc(100vh-160px)] ">
          <Units />
        </div>
      </div>
    </Layout>
  );
}

export default Index;
