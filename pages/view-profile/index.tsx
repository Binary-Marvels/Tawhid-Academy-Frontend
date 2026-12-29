import React from 'react';
import Head from 'next/head';
import ProfileView from '../../components/ProfileView/ProfileView';
import Layout from '../../components/Shared/Layout/Layout';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Settings - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <ProfileView />
    </Layout>
  );
}

export default Index;
