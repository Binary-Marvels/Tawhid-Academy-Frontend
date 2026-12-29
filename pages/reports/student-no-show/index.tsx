import React from 'react';
import Head from 'next/head';
import Layout from '../../../components/Shared/Layout/Layout';
import StudentNoShowTable from '../../../components/StudentNoShowTable/StudentNoShowTable';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Reports - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <StudentNoShowTable />
    </Layout>
  );
}

export default Index;
