import React from 'react';

interface ScoreDonutProps {
  percentage: number; // 0-100 — treated as the "correct/pass" portion
  size?: number;
  strokeWidth?: number;
  correctColor?: string;
  incorrectColor?: string;
  trackColor?: string;
  centerLabel?: React.ReactNode;
  bottomLabel?: string;
}

function ScoreDonut({
  percentage,
  size = 90,
  strokeWidth = 8,
  correctColor = '#34C759',
  incorrectColor = '#FF3B30',
  trackColor = '#F1F1F1',
  centerLabel,
  bottomLabel,
}: ScoreDonutProps) {
  const clamped = Math.max(0, Math.min(100, percentage));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const correctLength = (clamped / 100) * circumference;
  const incorrectLength = circumference - correctLength;

  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={trackColor}
            strokeWidth={strokeWidth}
          />
          {clamped < 100 && (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={incorrectColor}
              strokeWidth={strokeWidth}
              strokeDasharray={`${incorrectLength} ${circumference}`}
              strokeDashoffset={-correctLength}
              strokeLinecap="round"
              transform={`rotate(-90 ${size / 2} ${size / 2})`}
            />
          )}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={correctColor}
            strokeWidth={strokeWidth}
            strokeDasharray={`${correctLength} ${circumference}`}
            strokeLinecap="round"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center text-[16px] font-semibold text-[#202224]">
          {centerLabel ?? `${clamped}%`}
        </div>
      </div>
      {bottomLabel && (
        <span className="text-[12px] text-text_color_secondary">{bottomLabel}</span>
      )}
    </div>
  );
}

export default ScoreDonut;

ScoreDonut.defaultProps = {
  size: undefined,
  strokeWidth: undefined,
  correctColor: undefined,
  incorrectColor: undefined,
  trackColor: undefined,
  centerLabel: undefined,
  bottomLabel: undefined,
};
