import { Image } from 'antd';
import { useRouter } from 'next/router';
import React from 'react';

function AddNew({
  path,
  url,
  title,
  prefix,
  prefixActive,
  suffix,
  suffixActive,
  prefixSize = 30,
}: {
  path: string;
  url: string;
  title: string;
  prefix: string;
  prefixActive: string;
  suffix: string;
  suffixActive: string;
  prefixSize?: number;
}) {
  const router = useRouter();

  const isActive = path === url;

  return (
    <div className="px-1">
      <a
        href={url}
        onClick={(e) => {
          // allow middle/ctrl/meta/shift/right clicks to behave normally
          if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
            e.preventDefault();
            router.push(url, undefined, { shallow: true });
          }
        }}
        className={
          isActive
            ? 'w-full h-[50px] px-6 flex items-center my-2 rounded-[10px] bg-primary_color text-white hover:bg-primary_color hover:text-white cursor-not-allowed sidebar_btn'
            : 'w-full h-[50px] px-6 flex items-center my-2 rounded-[10px] hover:bg-primary_color_lite cursor-pointer bg-white text-text_color hover:text-text_color sidebar_btn'
        }
        style={{ textDecoration: 'none' }}
      >
        <div className="w-full flex justify-between items-center">
          <div className="flex justify-start items-center gap-x-3">
            <Image
              src={isActive ? prefixActive : prefix}
              alt="user"
              preview={false}
              height={prefixSize}
              width={prefixSize}
            />
            <span
              className={
                isActive
                  ? 'text-[14px] font-medium text-white leading-5'
                  : 'text-[14px] font-medium text-[#5C5E64] leading-5'
              }
            >
              {title}
            </span>
          </div>
          <Image
            src={isActive ? suffixActive : suffix}
            alt="plus"
            preview={false}
            height={20}
            width={20}
          />
        </div>
      </a>
    </div>
  );
}

AddNew.defaultProps = {
  prefixSize: 30,
};

export default AddNew;
