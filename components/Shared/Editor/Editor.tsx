/* eslint-disable no-nested-ternary */
import React, { useEffect, useState } from 'react';
import 'react-quill/dist/quill.snow.css';
import dynamic from 'next/dynamic';

const ReactQuill = dynamic(() => import('react-quill'), { ssr: false });

function JobRoleEditor({
  setState,
  data,
  calHeight,
  calWidth,
}: {
  setState: any;
  // eslint-disable-next-line react/require-default-props
  data?: string;
  calHeight: number;
  calWidth: number;
}) {
  const [editorData, setEditorData] = useState(data || '');

  const toolbarOptions = [
    // [{ size: ['small', false, 'large', 'huge'] }], // custom dropdown
    [{ header: [1, 2, 3, 4, 5, 6, false] }],

    ['bold', 'italic', 'underline', 'strike'], // toggled buttons
    ['blockquote', 'code-block'],
    ['link', 'image', 'video'],

    [{ list: 'ordered' }, { list: 'bullet' }, { list: 'check' }],
    [{ indent: '-1' }, { indent: '+1' }], // outdent/indent
    [{ direction: 'rtl' }], // text direction

    [{ color: [] }, { background: [] }], // dropdown with defaults from theme
    // [{ font: [] }],
    [{ align: [] }],
  ];

  const modules = {
    toolbar: toolbarOptions,
  };

  const handleEditorChange = (editor: any) => {
    setEditorData(editor);
    setState(editor?.length <= 1 ? '' : editor);
  };

  useEffect(() => {
    setEditorData(data || '');
  }, [data]);

  return (
    <div className="h-full">
      <ReactQuill
        style={{
          height: `${
            calWidth > 800
              ? calHeight - 323
              : calWidth > 528
              ? calHeight - 347
              : calWidth > 472
              ? calHeight - 347
              : calWidth > 330
              ? calHeight - 371
              : calHeight - 395
          }px`,
        }}
        modules={modules}
        theme="snow"
        value={editorData}
        onChange={handleEditorChange}
      />
    </div>
  );
}

export default JobRoleEditor;
