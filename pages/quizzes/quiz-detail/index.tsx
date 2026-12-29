import React from 'react';
import Head from 'next/head';
import Layout from '../../../components/Shared/Layout/Layout';
import ViewQuiz from '../../../components/ViewQuiz/ViewQuiz';
import Breadcrumbs from '../../../components/Shared/Breadcrumb/Breadcrumb';

const index = () => (
  <Layout>
    <Head>
      <title>{`Quiz Detail - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
    </Head>
    <div className="w-full  relative overflow-y-hidden rounded-br-lg rounded-bl-lg">
      {/* Dynamic Breadcrumb */}
      <Breadcrumbs />
    </div>

    <div className=" md:px-7 lg:px-8 w-full bg-white overflow-y-auto h-[calc(100vh-170px)] pb-2 rounded-bl-[20px] rounded-[20px]">
      <ViewQuiz />
    </div>
  </Layout>
);

export default index;
