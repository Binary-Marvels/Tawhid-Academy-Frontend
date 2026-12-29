import React from 'react';
import Head from 'next/head';
import Layout from '../../../components/Shared/Layout/Layout';
import EditSubject from '../../../components/Subject/EditSubject';
import Breadcrumbs from '../../../components/Shared/Breadcrumb/Breadcrumb';

const index = () => (
  <Layout>
    <Head>
      <title>{`Edit subject - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
    </Head>

    <div className="w-full h-full overflow-hidden">
      {/* Dynamic Breadcrumb */}
      <Breadcrumbs />
      {/* Was doing it */}
      <div className="w-full h-[calc(100vh-180px)]">
        <EditSubject />
      </div>
    </div>
  </Layout>
  );

export default index;
