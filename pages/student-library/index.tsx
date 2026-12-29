import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import StudentLibrary from '../../components/StudentLibrary/StudentLibrary';
import Breadcrumbs from '../../components/Shared/Breadcrumb/Breadcrumb';

const index = () => (
  <Layout>
    <Head>
      <title>{`Student Library - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
    </Head>
    <div className="w-full h-full">
      <div className="flex justify-start items-center border-[1px] border-t-[0px] border-x-[0px] border-solid border-[#E5E5EA] min-h-[72px]">
        {/* Dynamic Breadcrumb */}
        <Breadcrumbs />
      </div>
      <div className="w-full h-[calc(100vh-160px)]">
        <StudentLibrary />
      </div>
    </div>
  </Layout>
);

export default index;
