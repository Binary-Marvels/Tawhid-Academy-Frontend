import React from 'react';
import Head from 'next/head';
import Layout from '../../../../components/Shared/Layout/Layout';
import Breadcrumbs from '../../../../components/Shared/Breadcrumb/Breadcrumb';
import ReadBook from '../../../../components/StudentLibrary/Library/ReadBook';

const index = () => (
  <Layout>
    <Head>
      <title>{`Edit Book - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
    </Head>
    <div className="flex justify-start items-center border-[1px] border-t-[0px] border-x-[0px] border-solid border-[#E5E5EA] min-h-[72px]">
      {/* Dynamic Breadcrumb */}
      <Breadcrumbs />
    </div>

    <div className="w-full h-[calc(100vh-160px)]">
      <ReadBook />
    </div>
  </Layout>
);

export default index;
