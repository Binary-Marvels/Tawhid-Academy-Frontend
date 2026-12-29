import { LeftOutlined } from '@ant-design/icons';
import { useRouter } from 'next/router';
import React from 'react';

function LmsFormHeader({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  const router = useRouter();
  return (
    <div className="flex flex-row items-center justify-between w-full bg-white rounded-t-[21px] border-[2px] border-t-0 border-x-0 border-b-[#F2F3F5] border-solid py-4 px-6">
      <div className="flex items-center gap-2">
        <LeftOutlined
          onClick={() => router.back()}
          className="text-primary_color text-[16px] cursor-pointer"
        />
        <h2 className="text-[18px] font-bold text-primary_color">{title}</h2>
      </div>
      {children && <div>{children}</div>}
    </div>
  );
}

// ✅ Explicitly set defaultProps
LmsFormHeader.defaultProps = {
  children: null,
};

export default LmsFormHeader;
