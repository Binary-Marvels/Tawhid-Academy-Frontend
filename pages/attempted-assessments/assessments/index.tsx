import React from 'react';
import Head from 'next/head';
import { Button, Image } from 'antd';
import { useRouter } from 'next/router';
import Layout from '../../../components/Shared/Layout/Layout';
import CheckAssessment from '../../../components/DemoCourses/Assessments/CheckAssessment';

function Index() {
  const router = useRouter();

  return (
    <Layout>
      <Head>
        <title>{`Check Assessment - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>
      <div className="bg-white pt-5 pb-10 px-5 h-full w-full rounded-[10px] overflow-auto">
        <div className="w-full flex justify-start items-center mb-4">
          <Button
            onClick={() => router.back()}
            className="flex items-center gap-1 cursor-pointer !bg-transparent !border-none !shadow-none p-0"
          >
            <Image
              alt="Go back"
              preview={false}
              src="/assets/icons/arrowLeft.svg"
              height={20}
              width={20}
            />
            <span>Back</span>
          </Button>
        </div>
        <CheckAssessment />
      </div>
    </Layout>
  );
}

export default Index;
