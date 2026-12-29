/* eslint-disable consistent-return */
/* eslint-disable no-underscore-dangle */
import React from 'react';
import LmsCard from '../../Shared/LmsCard/LmsCard';

function QuizCardInfo({
  data,
}: {
  data: any;

}) {
  return (
    <div className="p-4 min-h-[calc(100vh-618px)]">
      <div className="flex w-full h-full justify-start items-center flex-wrap gap-[20px]">
        {data?.map((quiz: any) => (
          <LmsCard card={quiz} type="quiz" key={quiz?.id} />
        ))}
      </div>
    </div>
  );
}

export default QuizCardInfo;
