import { EditFilled, LeftOutlined } from '@ant-design/icons';
import { Button } from 'antd';
import { useRouter } from 'next/router';
import React from 'react';

export default function LessonPagesHeader({
  pageTitle,
}: {
  pageTitle: string;
}) {
  const router = useRouter();
  const { query } = router;
  const { id } = query;
  const parsedId = id ? Number(id) : null;
  return (
    <div className="h-[60px] w-full flex flex-row justify-between items-center bg-[#FAFBFC] rounded-t-[15px] px-4">
      <div className="flex flex-row gap-4 !text-primary_color !font-bold">
        <div>
          <LeftOutlined onClick={() => router.back()} />
        </div>
        <div className="max-w-[600px] truncate">{pageTitle}</div>
      </div>
      <Button
        className="cursor-pointer !border-none text-white bg-primary_color hover:!bg-primary_color font-[600] text-[12px]"
        icon={<EditFilled className="!text-white" />}
        type="primary"
        onClick={(e) => {
          e?.preventDefault();
          e?.stopPropagation();
          router.push(`/lessons/edit-lesson?id=${parsedId}`);
        }}
      >
        Edit
      </Button>
    </div>
  );
}
