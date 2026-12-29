import React, { useState } from 'react';
import { Breadcrumb, Image } from 'antd';
import { LeftOutlined } from '@ant-design/icons';
import { useRouter } from 'next/router';
import Link from 'next/link';
import Layout from '../../../components/Shared/Layout/Layout';
import AttemptQuiz from '../../../components/Quiz/AttemptQuiz/AttemptQuiz';

function Index() {
  const router = useRouter();
  const [quizName, setQuizName] = useState<string>('Quiz');

  return (
    <Layout>
      <div className="w-full h-full relative overflow-y-hidden border rounded-tl-[20px] rounded-tr-[20px]">
        {/* Breadcrumb */}
        <div className="px-4 py-2">
          <Breadcrumb>
            <Breadcrumb.Item>
              <Link href="/quizzes">Quizes</Link>
            </Breadcrumb.Item>
            <Breadcrumb.Item>Attempt Quiz</Breadcrumb.Item>
          </Breadcrumb>
        </div>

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
              {quizName}
            </p>
          </div>
        </div>
        <div className="px-5 md:px-7 lg:px-8 w-full bg-white h-[calc(100vh-160px)] overflow-y-auto pt-[62px] pb-2 rounded-[20px]">
          <AttemptQuiz onQuizLoad={(quiz: any) => setQuizName(quiz?.title || 'Quiz')} />
        </div>
      </div>
    </Layout>
  );
}

export default Index;
