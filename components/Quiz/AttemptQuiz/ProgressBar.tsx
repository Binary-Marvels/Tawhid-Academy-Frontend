/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/require-default-props */
import React, { useState, useEffect } from 'react';
import { Steps, Button } from 'antd';
import { ArrowLeftOutlined, ArrowRightOutlined } from '@ant-design/icons';
import useWindowSize from '../../../hooks/windowDimensions';

interface ProgressBarProps {
  setCurrentIndex: any;
  currentStep: number;
  totalQuestions: number;
  questions: any;
  answers: {
    questionId: number;
    optionId?: number;
    shortAnswer?: string;
    questionType: string;
  }[];
}

function ProgressBar({
  setCurrentIndex,
  currentStep,
  totalQuestions,
  questions,
  answers,
}: ProgressBarProps) {
  const { width } = useWindowSize();
  const [page, setPage] = useState(0);
  const [stepsPerPage, setStepsPerPage] = useState(7);

  useEffect(() => {
    if (width > 1200) setStepsPerPage(10);
    else if (width > 800) setStepsPerPage(7);
    else if (width > 550) setStepsPerPage(5);
    else if (width > 400) setStepsPerPage(4);
    else setStepsPerPage(3);
  }, [width]);

  const totalPages = Math.ceil(totalQuestions / stepsPerPage);

  // 🟢 Automatically switch pages when currentStep moves past visible range
  useEffect(() => {
    const newPage = Math.floor(currentStep / stepsPerPage);
    if (newPage !== page) {
      setPage(newPage);
    }
  }, [currentStep, stepsPerPage]);

  const allSteps = Array.from({ length: totalQuestions }, (_, i) => {
    const currentQuestionId = questions[i]?.id; // get real questionId at index i
    const isAnswered = answers?.find(
      (ans) => ans?.questionId === currentQuestionId,
    );
    let bgColor = 'bg-[#B3B3B3] text-white font-semiBold text-[1.1rem]'; // default: upcoming
    if (isAnswered) {
      bgColor = 'bg-[#067460] text-white  font-semiBold text-[1.1rem]'; // completed
    }
    if (i === currentStep) {
      bgColor = 'bg-[#F1AB16] text-white font-semiBold text-[1.1rem]'; // current
    }

    return {
      icon: (
        <div
          className={`w-8 h-8 flex items-center justify-center rounded-full text-sm ${bgColor} cursor-pointer`}
        >
          {i + 1}
        </div>
      ),
      onClick: () => {
        setCurrentIndex(i);
      },
    };
  });

  const paginatedSteps = allSteps.slice(
    page * stepsPerPage,
    (page + 1) * stepsPerPage,
  );

  const currentStepOnPage = currentStep - page * stepsPerPage;

  return (
    <div className="progress_bar_container flex items-center gap-2">
      <Button
        onClick={() => setPage((p) => Math.max(p - 1, 0))}
        disabled={page === 0}
        icon={<ArrowLeftOutlined />}
      />
      <Steps
        current={currentStepOnPage}
        items={paginatedSteps}
        responsive={false}
        size="small"
      />
      <Button
        onClick={() => setPage((p) => Math.min(p + 1, totalPages - 1))}
        disabled={page === totalPages - 1}
        icon={<ArrowRightOutlined />}
      />
    </div>
  );
}

export default ProgressBar;
