/* eslint-disable react/jsx-no-useless-fragment */
import { message } from 'antd';
import React from 'react';
import { useRouter } from 'next/router';
import { useQuery } from 'react-query';
import { getQuizById } from '../../services/quiz';
import QuizViewCard from './QuizViewCard';
import ContentSection from '../Shared/ContentSection/ContentSection';
import LmsDetailsTabs from '../Shared/LmsDetailsTabs/LmsDetailsTabs';
import { quizWidgets } from '../../utils/DetailTabWidgets';
import HeaderDetail from '../Shared/HeaderDetail/HeaderDetail';
import QuizStudentsCards from './QuizStudentsCards';

function ViewQuiz() {
  const router = useRouter();
  const raw = localStorage.getItem('toheeda-academy') as any;
  const parsedDataUser = JSON.parse(raw);
  const userRole = parsedDataUser?.User?.role;
  const { id }: any = router.query;
  const { data, refetch } = useQuery(['view-quiz-by-id', id], () => getQuizById(Number(id)), {
    enabled: !!id,
    onError: (err: any) => {
      message.error(err?.response?.data?.message);
    },
  });
  return (
    <div className="w-full h-full overflow-hidden">
      <HeaderDetail id={id} title="Quiz" />
      <div className="bg-[#ffffff] rounded-b-[15px] h-[calc(100vh-230px)] overflow-auto p-[30px] mobile:p-[15px]">
        <div className="pb-4  ">
          <ContentSection
            image={
              data?.data?.Image?.url
                ? `${process.env.NEXT_PUBLIC_BACKEND_URL}/${data?.data?.Image?.url}`
                : '/assets/images/dummy.jpg'
            }
            title={data?.data?.title}
            description={data?.data?.description}
            createdAt={data?.data?.createdAt}
            createdBy={data?.data?.CreatedBy?.name}
            updatedAt={data?.data?.updatedAt}
          />
          {/* Tabs Section */}
          <LmsDetailsTabs tab1Title="Quiz Details" widgets={quizWidgets({ data: data?.data })} />
        </div>
        {data?.data?.Question?.map((ques: any, index: any) => (
          <QuizViewCard key={ques?.id} ques={ques} index={index} refetch={refetch} />
        ))}
        {userRole === 'TEACHER' && <QuizStudentsCards />}
      </div>
    </div>
  );
}

export default ViewQuiz;
