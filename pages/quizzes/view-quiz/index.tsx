/* eslint-disable max-len */
import React from 'react';
import Head from 'next/head';
import Layout from '../../../components/Shared/Layout/Layout';
import Breadcrumbs from '../../../components/Shared/Breadcrumb/Breadcrumb';
import QuizData from '../../../components/ViewQuiz/QuizData';

const index = () => (
  <Layout>
    <Head>
      <title>{`View Quiz - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
    </Head>
    <div className="w-full relative overflow-y-hidden rounded-br-lg rounded-bl-lg">
      {/* Dynamic Breadcrumb */}
      <Breadcrumbs />
    </div>

    {/* <div className="md:px-7 lg:px-8 w-full bg-white overflow-y-auto h-[calc(100vh-170px)] pb-2 rounded-bl-[20px] rounded-[20px]"> */}
    <div className="md:px-7 lg:px-8 w-full pb-2 rounded-[20px] h-full">
      <QuizData />
    </div>
  </Layout>
);

export default index;
