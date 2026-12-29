/* eslint-disable react/require-default-props */
import React from 'react';
import { Rate } from 'antd';
import { FIVE_POINT_SCALE, scoreLabel } from './evaluationUtils';

interface StarRatingProps {
  // number of stars: the question's max score
  count: number;
  value?: number;
  onChange?: (value: number) => void;
  // view only
  readOnly?: boolean;
  size?: number;
}

/**
 * A question's score as stars: one star per point, from 1 up to the
 * question's own number of stars. Shows "3 / 5" beside the stars, and the
 * scale label (Very Good, ...) for 5-star questions.
 */
function StarRating({
  count,
  value,
  onChange,
  readOnly = false,
  size = 18,
}: StarRatingProps) {
  const label = scoreLabel(value, count);
  return (
    <div className="flex items-center gap-2 shrink-0 flex-wrap justify-end">
      <Rate
        count={count}
        value={value || 0}
        disabled={readOnly}
        onChange={(next) => onChange?.(next)}
        tooltips={count === 5 ? FIVE_POINT_SCALE.map((s) => s.label) : undefined}
        style={{ fontSize: size, color: '#F5A623' }}
        className="leading-none whitespace-normal [&_.ant-rate-star]:!me-[3px]"
      />
      <div className="min-w-[44px] text-right leading-tight">
        <div className="text-[13px] font-semibold text-[#2F2F2F]">
          {value || 0}
          {' '}
          /
          {' '}
          {count}
        </div>
        {label && <div className="text-[11px] text-[#6E6E73]">{label}</div>}
      </div>
    </div>
  );
}

export default StarRating;
