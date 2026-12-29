import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import SavedLibrary from '../../components/SavedLibrary/SavedLibrary';

const index = () => (
  <Layout>
    <Head>
      <title>{`Saved Library - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
    </Head>
    <div className="w-full h-full">
      <div className="w-full h-[calc(100vh-160px)]">
        <SavedLibrary />
      </div>
    </div>
  </Layout>
  );

export default index;
