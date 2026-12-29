import React from 'react';

// eslint-disable-next-line max-len
function GraphsCard({
  title,
  count,
  backgroundColor,
}: {
  title: string;
  count: number;
  backgroundColor: string;
}) {
  return (
    <div
      className="w-full h-[120px] flex flex-col justify-center"
      style={{
        backgroundColor,
        borderRadius: '21px',
        color: '#FFFFFF',
        textAlign: 'center',
      }}
    >
      <div className="flex flex-col justify-around h-3/6">
        <h1 className="text-[18px] font-bold">{title}</h1>
        <h1 className="text-[22px] font-bold">{count}</h1>
      </div>
    </div>
  );
}

export default GraphsCard;
