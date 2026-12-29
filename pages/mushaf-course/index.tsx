import React from 'react';
import Head from 'next/head';
import Layout from '../../components/Shared/Layout/Layout';
import Breadcrumbs from '../../components/Shared/Breadcrumb/Breadcrumb';
import MushafCourse from '../../components/Mushaf/MushafCourse/MushafCourse';
import QuranComFonts from '../../components/Mushaf/QuranComFonts';

function MushafCourseIndex() {
  return (
    <Layout>
      <Head>
        <title>{`Mushaf Course - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="w-full h-full">
        {/* Dynamic Breadcrumb */}
        <Breadcrumbs />

        <QuranComFonts className="w-full h-[calc(100vh-120px)] overflow-y-auto bg-white rounded-[10px] p-[16px] mobile:p-[10px]">
          <MushafCourse />
        </QuranComFonts>
      </div>
    </Layout>
  );
}

export default MushafCourseIndex;
