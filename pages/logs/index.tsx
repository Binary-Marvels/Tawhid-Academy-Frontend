import React from 'react';
import Head from 'next/head';
import useAuth from '../../hooks/useAuth';
import Layout from '../../components/Shared/Layout/Layout';
import LogHistoryTable from '../../components/LogHistoryTable/LogHistoryTable';

function Index() {
  const { user } = useAuth();
  return (
    <Layout>
      <Head>
        <title>{`System Logs - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      {user === 'ADMIN' && (
        <div className="w-full px-[10px]">
          <LogHistoryTable />
        </div>
      )}
    </Layout>
  );
}

export default Index;
