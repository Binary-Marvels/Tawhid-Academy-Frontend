import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import RatingQuestions from '../../components/RatingQuestions/RatingQuestions';

const index = () => (
  <Layout>
    <Head>
      <title>{`Rating Questions - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
    </Head>
    <div className="w-full h-full">
      <div className="w-full h-[calc(100vh-160px)]">
        <RatingQuestions />
      </div>
    </div>
  </Layout>
  );

export default index;
