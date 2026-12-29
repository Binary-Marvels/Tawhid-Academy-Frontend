import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import EmailLogsTable from '../../components/EmailLogsTable/EmailLogsTable';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Email Logs - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="w-full px-[10px]">
        <EmailLogsTable />
      </div>
    </Layout>
  );
}

export default Index;
