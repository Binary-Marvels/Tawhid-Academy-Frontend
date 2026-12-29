import React from 'react';
import Head from 'next/head';
import Layout from '../../../components/Shared/Layout/Layout';
import AddUnit from '../../../components/Units/AddUnit';
import Breadcrumbs from '../../../components/Shared/Breadcrumb/Breadcrumb';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Add Unit - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="w-full ">
        {/* Dynamic Breadcrumb */}
        <Breadcrumbs />
      </div>

      <div className="w-full h-[calc(100vh-160px)]">
        <AddUnit />
      </div>
    </Layout>
  );
}

export default Index;
