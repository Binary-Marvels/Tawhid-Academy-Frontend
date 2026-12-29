import React from 'react';
import { Avatar, Image, Rate } from 'antd';
import ScoreDonut from './ScoreDonut';

interface Teacher {
  name: string;
  avatarUrl?: string;
  rating: number;
  reviewsCount: number;
}

interface QuizReviewHeaderProps {
  studentName: string;
  avatarUrl?: string;
  lesson: string;
  totalQuestions: number;
  submittedOn: string;
  teacher: Teacher;
  scoreObtained: number;
  scoreTotal: number;
  scoreBadge?: string;
  passPercentage: number;
}

function InfoBlock({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[12px] text-text_color_secondary">{label}</span>
      <span className="text-[14px] font-medium text-[#202224]">{value}</span>
    </div>
  );
}

function QuizReviewHeader({
  studentName,
  avatarUrl,
  lesson,
  totalQuestions,
  // attemptedQuestions,
  submittedOn,
  teacher,
  scoreObtained,
  scoreTotal,
  scoreBadge = 'Great Job',
  passPercentage,
}: QuizReviewHeaderProps) {
  return (
    <div className="w-full bg-white rounded-[10px] shadow-xl p-[20px] flex items-center justify-between gap-4 flex-wrap mobile:p-[15px]">
      <div className="flex items-start gap-3 flex-wrap">
        <div>
          <div className="flex items-center gap-3">
            <Avatar size={80} src={avatarUrl}>
              {studentName?.[0]}
            </Avatar>
          </div>
        </div>
        <div className="flex items-start justify-center flex-col gap-2">
          <div>
            <span className="text-[15px] font-semibold text-[#202224]">{studentName}</span>
          </div>
          <div className="flex items-start justify-center gap-8 flex-wrap">
            <InfoBlock label="Lesson" value={lesson} />
            <InfoBlock label="Total Questions" value={totalQuestions} />
            {/* <InfoBlock label="Attempted Questions" value={attemptedQuestions} /> */}
            <InfoBlock label="Submitted On" value={submittedOn} />

            <div className="flex flex-col gap-1">
              <span className="text-[12px] text-text_color_secondary">Assigned Teacher</span>
              <div className="flex items-center gap-1 bg-[#FFF4E5] text-[#D9822B] px-2 py-[2px] rounded-full text-[13px] font-medium w-fit">
                <Avatar size={18} src={teacher?.avatarUrl}>
                  {teacher?.name?.[0]}
                </Avatar>
                {teacher?.name}
              </div>
              <div className="flex items-center gap-1 text-[12px] text-text_color_secondary">
                <Rate
                  disabled
                  defaultValue={1}
                  count={1}
                  className="!text-[#FFB800] !text-[12px]"
                />
                <span>
                  {teacher?.rating}
                  {' '}
                  (
                  {teacher?.reviewsCount}
                  {' '}
                  Reviews)
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-6">
        <div className="flex items-center gap-3 bg-[#FFA7270D] border-solid border-[1px] border-[#8686861A] p-5 rounded-[5px]">
          <div>
            <Image src="/assets/icons/trophyIcon.svg" height={38} width={42} preview={false} />
          </div>
          <div className="flex flex-col items-center gap-2">
            <span className="text-[16px] leading-[16px] font-normal">Your Score</span>
            <span className="text-[22px] leading-[22px] font-medium">
              {scoreObtained ?? '00'}
              {' '}
              /
              {scoreTotal ?? '00'}
            </span>
          </div>
          <div>
            <span className="bg-[#13B23B1A] text-[#13B23B] border-solid border-[0.5px] border-[#13B23B] text-[11px] font-medium px-2 py-[2px] rounded-[5px]">
              {scoreBadge}
              {' '}
              🎉
            </span>
          </div>
        </div>

        <ScoreDonut percentage={passPercentage} bottomLabel="Pass" />
      </div>
    </div>
  );
}

export default QuizReviewHeader;

QuizReviewHeader.defaultProps = {
  avatarUrl: undefined,
  scoreBadge: undefined,
};
