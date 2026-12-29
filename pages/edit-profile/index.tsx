import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import EditProfile from '../../components/EditProfile/EditProfile';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Edit Profile - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <EditProfile />
    </Layout>
  );
}

export default Index;
