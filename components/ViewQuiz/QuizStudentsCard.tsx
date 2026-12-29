import {
 Button, Col, Image, Row,
} from 'antd';
import { useRouter } from 'next/router';
import React from 'react';

interface DataProps {
  id: number;
  Student: {
    id: number;
    firstName: string;
    lastName: string;
    User: { id: number; File: { url: string } };
  };
  retake: boolean;
  obtainMarks: string;
  totalMarks: string;
  Quiz: any;
}

function QuizStudentsCard({ cardData }: { cardData: DataProps }) {
  const router = useRouter();
  const { id, name, title }: any = router.query;
  const studentName = `${cardData?.Student?.firstName} ${cardData?.Student?.lastName}`;

  const takeQuiz = () => {
    if (cardData?.retake) {
      router.push(`/quizzes/attempt-quiz?id=${id}&attemptId=${cardData?.id}&r=${cardData?.retake}`);
    } else {
      router.push(`/quizzes/attempt-quiz?id=${id}&attemptId=${cardData?.id}`);
    }
  };

  return (
    <Row
      gutter={[12, 12]}
      className="my-2 p-4 border-[1px] border-solid border-[#8E8E93] rounded-[5px]"
    >
      <Col xxl={8} xl={8} lg={8} md={8} sm={8} xs={20}>
        <div className="flex justify-start items-center gap-2 h-full w-full">
          {cardData?.Student?.User?.File?.url ? (
            <Image
              height={45}
              width={45}
              src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${cardData?.Student?.User?.File?.url}`}
              preview={false}
              style={{
                width: 45,
                height: 45,
                borderRadius: '50%',
                objectFit: 'cover',
              }}
            />
          ) : (
            <div className="h-[45px] w-[45px] aspect-square bg-primary_color rounded-full text-white text-[18px] font-bold flex justify-center items-center">
              {cardData?.Student?.firstName?.charAt(0)}
            </div>
          )}
          <p className="!text-[16px] !leading-[18px] !font-medium !text-[#575759]">{studentName}</p>
        </div>
      </Col>
      {cardData?.retake && (
        <Col xxl={0} xl={0} lg={0} md={0} sm={0} xs={4}>
          <div className="flex justify-center items-center gap-2 h-full w-full">
            <Button
              className="w-[30px] flex justify-center items-center h-[23px] border-[1px] border-[#E5E5EA] rounded-[5px] !p-0 !bg-primary_color hover:!bg-primary_color"
              onClick={() => router.push(
                  `/quizzes/view-quiz?id=${cardData?.id}&&name=${name}&&title=${title}&&attemptId=${cardData?.id}`,
                )}
            >
              <Image height={8.9} width={15} src="/assets/icons/whiteEye.svg" preview={false} />
            </Button>
          </div>
        </Col>
      )}
      <Col xxl={4} xl={4} lg={4} md={4} sm={4} xs={9}>
        <div className="flex justify-center items-center gap-2 h-full w-full">
          <p className="!text-[16px] !leading-[18px] !font-medium !text-[#575759]">
            {cardData?.obtainMarks || '0'}
            {' '}
            /
            {cardData?.totalMarks}
          </p>
        </div>
      </Col>

      <Col xxl={5} xl={5} lg={5} md={5} sm={5} xs={9}>
        <div className="flex justify-center items-center gap-2 h-full w-full">
          <div className="py-2 px-3 rounded-[8px] text-white bg-[#FF6633] text-[12px] leading-[100%] font-medium truncate">
            {cardData?.Quiz?.Unit[0]?.title}
          </div>
        </div>
      </Col>
      <Col xxl={4} xl={4} lg={4} md={4} sm={4} xs={0}>
        {cardData?.retake && (
          <div className="flex justify-center items-center gap-2 h-full w-full">
            <Button
              className="w-[30px] flex justify-center items-center h-[23px] border-[1px] border-[#E5E5EA] rounded-[5px] !p-0 !bg-primary_color hover:!bg-primary_color"
              onClick={() => router.push(
                  `/quizzes/view-quiz?id=${cardData?.id}&&name=${name}&&title=${title}&&attemptId=${cardData?.id}`,
                )}
            >
              <Image height={8.9} width={15} src="/assets/icons/whiteEye.svg" preview={false} />
            </Button>
          </div>
        )}
      </Col>
      <Col xxl={3} xl={3} lg={3} md={3} sm={3} xs={6}>
        <div className="flex justify-center items-center gap-2 h-full w-full">
          <Button
            onClick={takeQuiz}
            className="flex justify-center items-center border-[1px] border-[#979797] rounded-[5px] !text-[12px] !leading-[100%] !font-medium !text-[#8E8E93]"
          >
            {cardData?.retake ? 'Retake Quiz' : 'Take Quiz'}
          </Button>
        </div>
      </Col>
    </Row>
  );
}

export default QuizStudentsCard;
