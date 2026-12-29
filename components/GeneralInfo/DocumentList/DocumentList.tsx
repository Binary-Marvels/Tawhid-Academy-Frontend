/* eslint-disable react/require-default-props */
import React from 'react';
import { Empty, Image } from 'antd';

interface DocumentItem {
  id: number;
  url: string;
  mimeType: string;
  size: string;
}

function DocumentList({ documents }: { documents?: DocumentItem[] }) {
  return (
    <div className="mb-4">
      {documents && documents?.length > 0 ? (
        documents?.map((doc) => {
          const isPDF = doc.mimeType === 'application/pdf'
            || doc?.url?.toLowerCase()?.endsWith('.pdf');
          const iconSrc = isPDF
            ? '/assets/icons/pdf_icon.svg'
            : '/assets/icons/doc_icon.svg';

          return (
            <a
              key={doc.id}
              href={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${doc.url}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <div
                style={{ border: '1px solid #e5e5ea' }}
                className="px-[11px] py-[6px] flex items-center gap-x-2 "
              >
                <div>
                  <Image alt="" src={iconSrc} preview={false} />
                </div>
                <div>
                  <div className="leading-[18px] font-medium text-[12px] !text-[#000000]">
                    {doc?.url
                      ?.split('/')
                      .pop()
                      ?.replace(/^[^-]+-/, '')}
                  </div>
                  <div className="leading-[18px] font-medium text-[12px] !text-[#000000]">
                    {doc?.size}
                  </div>
                </div>
              </div>
            </a>
          );
        })
      ) : (
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description="No Documents"
        />
      )}
    </div>
  );
}

export default DocumentList;
