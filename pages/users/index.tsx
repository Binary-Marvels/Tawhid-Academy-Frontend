import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import Users from '../../components/Users/Users';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Users - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <Users />
    </Layout>
  );
}

export default Index;
