/* eslint-disable no-nested-ternary */
import React from 'react';
import { Image } from 'antd';

interface AnswerBadgeProps {
  imageUrl?: string;
  label?: string;
  variant: 'correct' | 'incorrect' | 'neutral';
  wrap?: boolean; // true for free-text answers (e.g. SHORT_QUESTION)
}

function AnswerBadge({
  imageUrl, label, variant, wrap,
}: AnswerBadgeProps) {
  const variantClass = variant === 'correct'
    ? 'border-[#13B23B] bg-[#13B23B1A] text-[#13B23B]'
    : variant === 'incorrect'
      ? 'border-[#F50000] bg-[#FEECEB] text-[#F50000]'
      : 'border-[#E4E5E7] bg-[#F8F8F8] text-[#4A4A4A]';

  if (!imageUrl && wrap) {
    return (
      <div
        className={`max-w-[150px] px-3 py-[6px] rounded-[5px] border-solid border-[1px] text-left ${variantClass}`}
        title={label}
      >
        <span className="text-[13px] leading-[16px] font-normal line-clamp-1 break-words">
          {label || '—'}
        </span>
      </div>
    );
  }

  return (
    <div className={`min-w-[30px] h-[30px] rounded-[5px] border-solid border-[1px] flex items-center justify-center overflow-hidden ${variantClass}`}>
      {imageUrl ? (
        <Image src={imageUrl} preview className="!max-w-[60px] !w-full !h-full !object-cover" />
      ) : (
        <span className="text-[14px] leading-[12px] font-normal mx-1">{label}</span>
      )}
    </div>
  );
}

export default AnswerBadge;

AnswerBadge.defaultProps = {
  imageUrl: undefined,
  label: undefined,
  wrap: false,
};
