import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import EvaluationQuestions from '../../components/TeacherEvaluation/EvaluationQuestions';
import LmsFooter from '../../components/Shared/LmsFooter/LmsFooter';

function Index() {
  return (
    <Layout>
      <Head>
        <title>{`Evaluation Questions - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="w-full h-full">
        <EvaluationQuestions />
        <LmsFooter />
      </div>
    </Layout>
  );
}

export default Index;
