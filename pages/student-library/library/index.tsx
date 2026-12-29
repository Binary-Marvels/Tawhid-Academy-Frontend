import React from 'react';
import Head from 'next/head';
import Layout from '../../../components/Shared/Layout/Layout';
import Library from '../../../components/StudentLibrary/Library/Library';
import Breadcrumbs from '../../../components/Shared/Breadcrumb/Breadcrumb';

const index = () => (
  <Layout>
    <Head>
      <title>{`Student Library - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
    </Head>
    <div className="flex justify-start items-center border-[1px] border-t-[0px] border-x-[0px] border-solid border-[#E5E5EA] min-h-[72px]">
      {/* Dynamic Breadcrumb */}
      <Breadcrumbs />
    </div>
    <div className="w-full h-full">
      <div className="w-full h-[calc(100vh-160px)]">
        <Library />
      </div>
    </div>
  </Layout>
);

export default index;
