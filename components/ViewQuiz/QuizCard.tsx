/* eslint-disable no-nested-ternary */
import React from 'react';
import { Image } from 'antd';
import { CheckOutlined, CloseOutlined } from '@ant-design/icons';

interface QuizOption {
  id: string | number;
  label?: string;
  imageUrl?: string;
  selected: boolean;
  isCorrect: boolean;
}

interface QuizCardProps {
  index: number;
  question: string;
  earnedPoints: number | null;
  totalPoints: number;
  isCorrect: boolean | null; // null = unanswered
  options: QuizOption[];
  answer?: string | null;
}

function QuizCard({
  index,
  question,
  earnedPoints,
  totalPoints,
  isCorrect,
  options,
  answer,
}: QuizCardProps) {
  return (
    <div className="pb-6">
      <div className="bg-white border-solid border-[1px] border-[#8E8E9333] rounded-[10px] p-[20px] mobile:p-[15px]">
        <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
          {isCorrect === null ? (
            <span className="bg-[#F5F5F5] text-text_color_secondary text-[12px] font-medium px-3 py-[3px] rounded-full">
              Unanswered
            </span>
          ) : isCorrect ? (
            <span className="flex items-center gap-1 bg-[#E8F9EE] text-[#34C759] text-[12px] font-medium px-3 py-[3px] rounded-full">
              <CheckOutlined />
              {' '}
              Correct
            </span>
          ) : (
            <span className="flex items-center gap-1 bg-[#FEECEB] text-[#FF3B30] text-[12px] font-medium px-3 py-[3px] rounded-full">
              <CloseOutlined />
              {' '}
              Incorrect
            </span>
          )}
          <span
            className={`text-[12px] font-medium px-3 py-[3px] rounded-[5px] ${
              earnedPoints === 0
                ? 'text-[#F50000] bg-[#FEECEB] border-solid border-[0.5px] border-[#F50000]'
                : earnedPoints === totalPoints
                  ? 'text-[#13B23B] bg-[#13B23B1A] border-solid border-[0.5px] border-[#13B23B]'
                  : 'text-[#F5A623] bg-[#F5A6231A] border-solid border-[0.5px] border-[#F5A623]'
            }`}
          >
            {earnedPoints ?? 0}
            /
            {totalPoints ?? 0}
            {' '}
            Points
          </span>
        </div>

        <div className="text-[16px] text-[#202224] font-medium mb-4">
          {index}
          .
          {question}
        </div>

        <div className="flex flex-col gap-3">
          {options?.map((option) => {
            const isSelectedCorrect = option.selected && option.isCorrect;
            const isSelectedWrong = option.selected && !option.isCorrect;

            if (option.imageUrl) {
              return (
                <div
                  key={option.id}
                  className={`w-full rounded-[9px] border-[3px] border-solid ${
                    isSelectedCorrect || (!option.selected && option.isCorrect)
                      ? 'border-[#34C759]'
                      : isSelectedWrong
                        ? 'border-[#FF3B30]'
                        : 'border-[#FFFFFF]'
                  }`}
                >
                  <Image
                    className="!max-h-[250px] !h-full !w-full !rounded-[6px]"
                    src={option.imageUrl}
                    preview={false}
                  />
                </div>
              );
            }

            const rowClass = isSelectedCorrect
              ? 'bg-[#9eedb2] text-white'
              : isSelectedWrong
                ? 'bg-[#f99691] text-white'
                : 'bg-[#F5F6F7] text-[#4A4A4A]';

            return (
              <div
                key={option.id}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-[8px] text-[15px] font-medium ${rowClass}`}
              >
                <span
                  className={`w-[18px] h-[18px] rounded-full border-solid border-2 flex items-center justify-center shrink-0 ${
                    isSelectedCorrect || isSelectedWrong ? 'border-white' : 'border-[#C9CBCD]'
                  }`}
                >
                  {isSelectedCorrect && <CheckOutlined className="!text-[10px] !text-white" />}
                  {isSelectedWrong && <CloseOutlined className="!text-[10px] !text-white" />}
                </span>
                {option.label}
              </div>
            );
          })}
        </div>

        {answer && (
          <div
            className={`mt-4 flex items-start gap-2 rounded-[8px] p-4 ${isCorrect ? 'bg-[#EAF9F5]' : 'bg-[#FEECEB]'}`}
          >
            {/* bg-[#FEECEB] text-[#FF3B30] */}
            <span className={`mt-[2px] ${isCorrect ? 'text-[#0EA37E]' : 'text-[#FF3B30]'}`}>
              {isCorrect ? <CheckOutlined /> : <CloseOutlined />}
            </span>
            <div>
              <div
                className={`text-[14px] font-semibold mb-1 ${isCorrect ? 'text-[#0EA37E]' : 'text-[#FF3B30]'}`}
              >
                Answer
              </div>
              <div className="text-[13px] text-[#4A4A4A]">{answer}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default QuizCard;

QuizCard.defaultProps = {
  answer: undefined,
};
