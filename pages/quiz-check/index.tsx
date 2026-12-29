import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import StudentQuiz from '../../components/Quiz/StudentQuiz/StudentQuiz';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Student Quiz - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <StudentQuiz />
    </Layout>
  );
}

export default Index;
