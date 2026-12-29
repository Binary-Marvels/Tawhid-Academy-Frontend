import { Image } from 'antd';
import { useRouter } from 'next/router';
import React from 'react';

function Setting({
  path,
  loggedInUserRole,
  userId,
  isMobile = true,
}: {
  path: string;
  loggedInUserRole: string;
  userId: number;
  isMobile: boolean;
}) {
  const router = useRouter();
  const href = `/view-profile?userId=${userId}&userRole=${loggedInUserRole}`;
  const isActive = path === '/view-profile';

  const handleClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    // Allow right, middle, or ctrl/meta clicks to open normally
    if (e.button === 0 && !e.ctrlKey && !e.metaKey && !e.shiftKey) {
      e.preventDefault();
      router.push(href, undefined, { shallow: true });
    }
  };

  return (
    <div>
      {isMobile ? (
        <div className="w-full">
          <a
            href={href}
            onClick={handleClick}
            className={
              isActive
                ? 'w-full rounded-[10px] bg-primary_color cursor-pointer sidebar_btn h-[50px] flex justify-center items-center'
                : 'w-full rounded-[10px] hover:bg-primary_color_lite cursor-pointer bg-white text-text_color hover:text-text_color sidebar_btn h-[50px] flex justify-center items-center'
            }
            style={{ textDecoration: 'none' }}
          >
            <Image
              src={
                isActive ? '/assets/icons/setting_new_white.svg' : '/assets/icons/setting_new.svg'
              }
              alt="settings"
              preview={false}
              height={30}
              width={30}
            />
          </a>
        </div>
      ) : (
        <div className="px-4">
          <a
            href={href}
            onClick={handleClick}
            className={
              isActive
                ? 'w-full h-[50px] px-3 flex items-center my-2 rounded-[10px] bg-primary_color text-white hover:bg-primary_color hover:text-white cursor-not-allowed sidebar_btn'
                : 'w-full h-[50px] px-3 flex items-center my-2 rounded-[10px] hover:bg-primary_color_lite cursor-pointer bg-white text-text_color hover:text-text_color sidebar_btn'
            }
            style={{ textDecoration: 'none' }}
          >
            <div className="w-full flex justify-between items-center">
              <div className="flex justify-start items-center gap-x-3">
                <Image
                  src={
                    isActive
                      ? '/assets/icons/setting_new_white.svg'
                      : '/assets/icons/setting_new.svg'
                  }
                  alt="settings"
                  preview={false}
                  height={30}
                  width={30}
                />
                <span
                  className={
                    isActive
                      ? 'text-[14px] font-medium text-white leading-5'
                      : 'text-[14px] font-medium text-[#5C5E64] leading-5'
                  }
                >
                  Setting
                </span>
              </div>
            </div>
          </a>
        </div>
      )}
    </div>
  );
}

export default Setting;
