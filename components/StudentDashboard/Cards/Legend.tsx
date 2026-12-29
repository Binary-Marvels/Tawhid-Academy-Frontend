import React from 'react';

interface LegendProps {
  dotColor: string;
  label: string;
}

export default function Legend({ dotColor, label }: LegendProps) {
  return (
    <span className="flex items-center gap-1 whitespace-nowrap">
      <span className={`w-2 h-2 rounded-full ${dotColor}`} />
      <span className="leading-none">{label}</span>
    </span>
  );
}
