/* eslint-disable react/react-in-jsx-scope */
import { useRouter } from 'next/router';
import { Button } from 'antd';
import RatingQuestionsList from './RatingQuestionsList';

function RatingQuestions() {
  const router = useRouter();

  return (
    <>
      <div className="flex justify-between items-center border-[1px] border-t-[0px] border-x-[0px] border-solid border-[#E5E5EA] min-h-[72px] px-3">
        <h1 className="text-[15px] font-bold leading-[25px] text-[#029385]">Rating Questions</h1>
        <Button
          className="!bg-primary_color hover:!bg-primary_color !text-white py-2 px-4 rounded-[20px] border-transparent flex items-center h-[40px] min-w-[50px] sm:min-w-[90px] md:min-w-[133px] justify-center font-bold leading-[20px] text-[12px]"
          onClick={() => router.push('/rating-questions/add-questions')}
        >
          Add New Question
        </Button>
      </div>
      <RatingQuestionsList />
    </>
  );
}

export default RatingQuestions;
