import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import QuizCard from '../../components/QuizCard/QuizCard';
import Breadcrumbs from '../../components/Shared/Breadcrumb/Breadcrumb';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Quiz Card - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="w-full h-full">
        {/* Dynamic Breadcrumb */}
        <Breadcrumbs />

        <div className="w-full h-[calc(100vh-160px)]">
          <QuizCard />
        </div>
      </div>
    </Layout>
  );
}

export default Index;
