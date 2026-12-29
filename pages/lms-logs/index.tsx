import React from 'react';
import Head from 'next/head';
import useAuth from '../../hooks/useAuth';
import Layout from '../../components/Shared/Layout/Layout';
import LmsLogs from '../../components/LmsLogs/LmsLogs';

function Index() {
  const { user } = useAuth();
  return (
    <Layout>
      <Head>
        <title>{`LMS Logs - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      {user === 'ADMIN' && (
        <div className="w-full px-[10px]">
          <LmsLogs />
        </div>
      )}
    </Layout>
  );
}

export default Index;
