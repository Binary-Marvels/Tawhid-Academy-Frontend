import { Input } from 'antd';
import React from 'react';

function UnitSelect({ setUnit }: any) {
  return (
    <Input
      onChange={(e) => setUnit(e?.target?.value)}
      className="customSelect w-full max-w-[200px] p-[10px] h-[40px] pl-[20px] pr-[1px] bg-white rounded-[30px] !border-none"
      placeholder="Search Unit"
    />
  );
}

export default UnitSelect;
