 import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
 import CreateUser from '../../components/CreateAccount/CreateUser/CreateUser';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Create Account - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <CreateUser />
    </Layout>
  );
}

export default Index;
