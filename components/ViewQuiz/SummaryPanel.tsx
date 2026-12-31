import React from 'react';
import { Image } from 'antd';
import ScoreDonut from './ScoreDonut';

interface SummaryPanelProps {
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
  totalQuestions: number;
  timeTaken: string;
  avgTimePerQuestion: string;
}

function StatRow({
  label,
  value,
  valueColor,
}: {
  label: string;
  value: React.ReactNode;
  valueColor?: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <span className="text-[14px] leading-[14px] font-normal">{label}</span>
      </div>
      <span className="text-[14px] leading-[16px] font-bold" style={{ color: valueColor ?? '#202224' }}>
        {value}
      </span>
    </div>
  );
}

function SummaryPanel({
  correctCount,
  incorrectCount,
  unansweredCount,
  totalQuestions,
  timeTaken,
  avgTimePerQuestion,
}: SummaryPanelProps) {
  const percentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

  return (
    <div className="bg-white rounded-[15px] p-[20px] flex flex-col gap-5 mobile:p-[15px]">
      <div className="text-[16px] font-semibold text-[#202224]">Summary of Attempt</div>

      <div className="flex items-center gap-5">
        <ScoreDonut percentage={percentage} size={100} strokeWidth={9} />
        <div className="flex-1 flex flex-col gap-3">
          <StatRow
            label="Correct Answers"
            value={correctCount}
            valueColor="#F1AB16"
          />
          <StatRow
            label="Incorrect Answers"
            value={incorrectCount}
            valueColor="#ff9994"
          />
          <StatRow label="Unanswered" value={unansweredCount} />
          <div className="h-px bg-[#EEEFEF]" />
          <StatRow label="Total Questions" value={totalQuestions} />
        </div>
      </div>

      <div className="h-px bg-[#EEEFEF]" />

      <div className="flex items-center gap-3">
        <div className="w-[52px] h-[52px] rounded-[10px] bg-[#A55FEF0D] flex items-center justify-center border-solid border-[0.5px] border-[#A55FEF33]">
          <Image src="/assets/icons/timePurple.svg" preview={false} height={28} width={28} />
        </div>
        <div className="flex flex-col gap-1">
          <div className="text-[13px] leading-[16px] font-medium">Time Taken</div>
          <div className="text-[16px] leading-[16px] font-bold">{timeTaken ?? '00: 00 : 00'}</div>
          <div className="text-[12px] leading-[12px] font-normal text-[#8E8E93]">
            Avg. Time / Question
            {' '}
            {avgTimePerQuestion}
          </div>
        </div>
      </div>

      <div className="h-px bg-[#EEEFEF]" />

      <div className="flex items-center gap-3">
        <div className="w-[52px] h-[52px] rounded-[10px] bg-[#F1AB160D] flex items-center justify-center border-solid border-[0.5px] border-[#F1AB1633]">
          <Image src="/assets/icons/performanceIcon.svg" preview={false} height={28} width={22} />
        </div>
        <div className="flex flex-col gap-1">
          <div className="text-[13px] leading-[16px] font-medium">Performance</div>
          <div className="text-[12px] leading-[16px] font-semibold text-[#F1AB16]">
            Great Job! You passes the quiz.
          </div>
          <div className="text-[12px] leading-[12px] font-normal text-[#8E8E93]">
            Keep learning and improving
          </div>
        </div>
      </div>

      <div className="flex items-start gap-5 bg-[#A55FEF0D] border-solid border-[1px] border-[#A55FEF33] rounded-[10px] p-4">
        <span className="mt-[2px]">
          {/* <BulbOutlined />bulbPurple */}
          <Image src="/assets/icons/bulbPurple.svg" preview={false} height={39} width={35} />
        </span>
        <div>
          <div className="text-[16px] leading-[16px] font-bold text-[#A55FEF] mb-1">Quick Tip</div>
          <div className="text-[14px] leading-[20px] font-normal text-[#A55FEF]">
            Review your mistake to improve your
            understanding and score better next time.
          </div>
        </div>
      </div>
    </div>
  );
}

export default SummaryPanel;

StatRow.defaultProps = {
  valueColor: undefined,
};
