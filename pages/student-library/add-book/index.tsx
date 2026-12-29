import React from 'react';
import Head from 'next/head';
import Layout from '../../../components/Shared/Layout/Layout';
import Breadcrumbs from '../../../components/Shared/Breadcrumb/Breadcrumb';
import AddBook from '../../../components/StudentLibrary/AddBook/AddBook';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Add Book - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="w-full">
        {/* Dynamic Breadcrumb */}
        <Breadcrumbs />
      </div>

      <div className="w-full h-[calc(100vh-160px)]">
        <AddBook />
      </div>
    </Layout>
  );
}

export default Index;
