import React from 'react';

function StatCard({
  label,
  value,
  subText,
  children,
}: {
  label: string;
  value: string | number;
  subText: string;
  children: React.ReactNode;
}) {
  return (
    <div className="h-[100px] min-w-0 flex items-center justify-between gap-[10px] p-[10px] bg-white border-[1px] border-solid border-[rgba(134,134,134,0.2)] shadow-[0px_0px_6px_rgba(0,0,0,0.1)] rounded-[10px]">
      <div className="min-w-0 flex flex-col items-start font-medium text-[#5C5E64]">
        <span className="max-w-full pt-[6px] px-[5px] pb-[5px] text-[16px] leading-[16px] truncate">{label}</span>
        <span className="pt-[6px] px-[5px] text-[30px] leading-[27px] text-black">{value}</span>
        <span className="max-w-full pt-[6px] px-[5px] pb-[5px] text-[13px] leading-[16px] truncate">{subText}</span>
      </div>
      {children}
    </div>
  );
}

export function StatIcon({ color, icon }: { color: string; icon: React.ReactNode }) {
  return (
    <span
      className="w-[70px] h-[70px] shrink-0 flex items-center justify-center rounded-full text-[33px]"
      style={{ color, backgroundColor: `${color}1A` }}
    >
      {icon}
    </span>
  );
}

export default StatCard;
