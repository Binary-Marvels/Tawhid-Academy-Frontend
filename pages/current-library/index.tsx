import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import CurrentLibrary from '../../components/CurrentLibrary/CurrentLibrary';

const index = () => (
  <Layout>
    <Head>
      <title>{`Current Library - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
    </Head>
    <div className="w-full h-full">
      <div className="w-full h-[calc(100vh-160px)]">
        <CurrentLibrary />
      </div>
    </div>
  </Layout>
  );

export default index;
