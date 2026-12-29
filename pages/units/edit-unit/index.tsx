import React from 'react';
import Head from 'next/head';
import Layout from '../../../components/Shared/Layout/Layout';
import EditUnit from '../../../components/Units/EditUnit';
import Breadcrumbs from '../../../components/Shared/Breadcrumb/Breadcrumb';

const index = () => (
  <Layout>
    <Head>
      <title>{`Edit Unit - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
    </Head>
    <div className="w-full h-full">
      {/* Dynamic Breadcrumb */}
      <Breadcrumbs />

      <div className="w-full h-[calc(100vh-160px)]">
        <EditUnit />
      </div>
    </div>

  </Layout>
  );

export default index;
