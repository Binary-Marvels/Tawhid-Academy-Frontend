import React from "react";

// type
interface CertificateProps {
  name: string;
  date: string;
}

export default function Certificate({ name, date }: CertificateProps) {
  return (
    <div className="w-full md:w-80 flex flex-col gap-3 items-center">

      {/* certificate card */}
      <div className="relative w-full h-[170px] sm:h-[170px] rounded-[24px] border border-gray-300 overflow-hidden flex flex-col items-center bg-white">

        {/* decorative corners */}
        <div className="absolute -top-8 -left-8 w-[75px] h-[75px] bg-teal-800 rounded-[80%]" />
        <div className="absolute -bottom-8 -left-8 w-[75px] h-[75px] bg-yellow-400 rounded-[80%]" />
        <div className="absolute -top-8 -right-8 w-[75px] h-[75px] bg-yellow-400 rounded-[80%]" />
        <div className="absolute -bottom-8 -right-8 w-[75px] h-[75px] bg-teal-800 rounded-[80%]" />

        {/* banner */}
        <div className="absolute top-[14px] left-1/2 -translate-x-1/2 skew-y-[-5deg] w-[210px] h-[40px] bg-[#fde4c8] flex justify-center items-center">
          <div className="flex flex-col items-center skew-y-[5deg]">
            <div className="font-quicksand font-bold text-[11px] text-[#f7941e]">
              TAWHID ACADEMY
            </div>
            <div className="font-fredoka text-[18px] text-teal-800 -mt-1">
              Certificate
            </div>
          </div>
        </div>

        {/* content */}
        <div className="mt-[68px] px-4 sm:px-5 text-center w-full text-teal-800">
          <div className="font-quicksand font-bold text-[10px] mb-1">
            This certificate is awarded to
          </div>

          <div className="font-fredoka font-bold text-[22px] text-[#f7941e] mb-1">
            {name}
          </div>

          <hr className="w-[150px] border-t border-green-600 mx-auto mb-1" />

          <div className="font-quicksand font-bold text-[10px] leading-tight">
            Who lost her first tooth on
            <br />
            {date}
          </div>
        </div>
      </div>
    </div>
  );
}
