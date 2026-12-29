/* eslint-disable react/no-danger */
import { Empty } from 'antd';
import React from 'react';

interface TeacherNotesProps {
  content: string; // this is your dangerous HTML string
}

function TeacherNotes({ content }: TeacherNotesProps) {
  return content !== undefined ? (
    <div className="mt-2 px-[20px]">
      {/* <div className="font-semibold leading-[42px] text-[32px]">Teachers Notes:</div> */}
      <div
        className="custom-html-content"
        dangerouslySetInnerHTML={{ __html: content }}
        style={{ marginTop: '10px' }}
      />
    </div>
  ) : (
    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No Notes Found" />
  );
}

export default TeacherNotes;
