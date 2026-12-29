import React from 'react';
import StudentDetailsCard from './StudentDetailsCard';

export default function StudentDetails() {
  return (
    <div className="flex flex-col gap-[20px] my-4">
      <h3 className="font-[600] text-[#000] opacity-60 text-[16px] leading-[18px]">
        Next Session Student details
      </h3>
      <StudentDetailsCard />
    </div>
  );
}
