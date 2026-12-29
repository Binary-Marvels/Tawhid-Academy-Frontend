/* eslint-disable react/require-default-props */
import React, { useState, useRef, useEffect } from 'react';

interface ReadMoreHtmlProps {
  html: string;
  textClassName?: string;
  buttonStyle?: string;
  collapsedHeight?: number; // in px
}

function ReadMoreHtml({
  html,
  textClassName = '',
  buttonStyle = '',
  collapsedHeight = 90, // default collapsed height in pixels
}: ReadMoreHtmlProps) {
  const [expanded, setExpanded] = useState(false);
  const [needsTruncation, setNeedsTruncation] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (contentRef.current) {
      setNeedsTruncation(contentRef.current.scrollHeight > collapsedHeight);
    }
  }, [html, collapsedHeight]);

  return (
    <div>
      <div
        ref={contentRef}
        className={`${textClassName} transition-all duration-300 overflow-hidden lms-detail-html`}
        style={{
          maxHeight: expanded ? '10000px' : `${collapsedHeight}px`,
        }}
        // eslint-disable-next-line react/no-danger
        dangerouslySetInnerHTML={{ __html: html }}
      />
      {needsTruncation && (
        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          className={`!text-[#029385] underline cursor-pointer hover:!text-[#029385] !font-bold transition bg-transparent border-none p-0 ${buttonStyle}`}
          style={{ background: 'none', border: 'none' }}
        >
          {expanded ? 'Read less' : 'Read more'}
        </button>
      )}
    </div>
  );
}

export default ReadMoreHtml;
