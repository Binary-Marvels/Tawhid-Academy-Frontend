import React from 'react';
import Head from 'next/head';
import { Breadcrumb } from 'antd';
import Link from 'next/link';
import LessonVideo from '../../../components/LessonVideo/LessonVideo';
import LessonLayout from '../../../components/Shared/Layout/LessonLayout/LessonLayout';

function Index() {
  return (
    <LessonLayout>
      <Head>
        <title>{`Subjects - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>

      <div className="w-full h-[calc(100vh-160px)]">
        {/* Breadcrumb */}
        <div className="px-4 py-2">
          <Breadcrumb>
            <Breadcrumb.Item>
              <Link href="/lessons">Lessons</Link>
            </Breadcrumb.Item>
            <Breadcrumb.Item>
              Lesson video
            </Breadcrumb.Item>
          </Breadcrumb>
        </div>

        <div className="w-full h-full">
          <LessonVideo />
        </div>
      </div>
    </LessonLayout>
  );
}

export default Index;
