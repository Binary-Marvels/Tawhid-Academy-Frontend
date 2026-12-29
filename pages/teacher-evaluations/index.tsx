import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import TeacherEvaluations from '../../components/TeacherEvaluation/TeacherEvaluations';
import LmsFooter from '../../components/Shared/LmsFooter/LmsFooter';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Teacher Evaluations - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="w-full h-full">
        <TeacherEvaluations />
        <LmsFooter />
      </div>
    </Layout>
  );
}

export default Index;
