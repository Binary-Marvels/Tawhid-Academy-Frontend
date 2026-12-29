import React from 'react';
import { Image } from 'antd';
import { LeftOutlined } from '@ant-design/icons';
import { useRouter } from 'next/router';
import Layout from '../../../components/Shared/Layout/Layout';
import UpdateQuizForm from '../../../components/Quiz/UpdateQuiz/UpdateQuizForm';
import Breadcrumbs from '../../../components/Shared/Breadcrumb/Breadcrumb';

export default function Quizzes() {
  const router = useRouter();
  return (
    <Layout>
      <div className="w-full h-full relative overflow-y-hidden border rounded-tl-[20px] rounded-tr-[20px]">
        {/* Dynamic Breadcrumb */}
        <Breadcrumbs />

        {/* Header */}
        <div className="h-[70px] w-[100%] flex bg-[#FAFBFC] justify-between items-center absolute z-[1] px-4 md:px-6 lg:px-8 rounded-tl-[20px] rounded-tr-[20px]">
          <div className="flex gap-3 items-center">
            <LeftOutlined
              onClick={() => router.back()}
              className="text-text_color text-[16px]"
            />
            <div className="bg-white h-[40px] w-[40px] rounded-[5px] flex items-center justify-center p-1.5">
              <Image src="/assets/icons/lmsHeader.png" preview={false} />
            </div>
            <p className="text-primary_color font-roboto font-bold text-[15px] leading-[25px]">
              Edit Quiz
            </p>
          </div>
        </div>

        <div className="w-full bg-white h-[calc(100vh-160px)] overflow-y-auto pt-[62px] pb-2 rounded-[20px]">
          <UpdateQuizForm />
        </div>
      </div>
    </Layout>
  );
}
