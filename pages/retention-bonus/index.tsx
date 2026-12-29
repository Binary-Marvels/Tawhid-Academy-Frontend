import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import RetentionBonus from '../../components/RetentionBonus/RetentionBonus';
import LmsFooter from '../../components/Shared/LmsFooter/LmsFooter';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Retention Bonus - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="w-full h-full">
        <RetentionBonus />
        <LmsFooter />
      </div>
    </Layout>
  );
}

export default Index;
