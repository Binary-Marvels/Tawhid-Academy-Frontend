import React from 'react';
import Head from 'next/head';
import Layout from '../../../components/Shared/Layout/Layout';
import CreateSubject from '../../../components/Subject/CreateSubject';
import Breadcrumbs from '../../../components/Shared/Breadcrumb/Breadcrumb';

const index = () => (
  <Layout>
    <Head>
      <title>{`Add subject - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
    </Head>
    <div className="w-full h-full overflow-hidden">
      <div className="w-full">
        {/* Dynamic Breadcrumb */}
        <Breadcrumbs />
      </div>
      <div className="w-full h-[calc(100vh-160px)]">
        <CreateSubject />
      </div>
    </div>
  </Layout>
);

export default index;
