/* eslint-disable jsx-a11y/no-static-element-interactions */
/* eslint-disable jsx-a11y/click-events-have-key-events */
import { Image } from 'antd';
import { useRouter } from 'next/router';
import React from 'react';
import { useQueryClient } from 'react-query';

function Logout({ isMobile = true }: { isMobile: boolean }) {
  const router = useRouter();
  const queryClient = useQueryClient();

  const handleLogout = () => {
    localStorage.removeItem('toheeda-academy');
    queryClient.clear();
    router?.push('/login');
  };

  return (
    <div>
      {isMobile ? (
        <div
          className="w-full rounded-[10px] hover:!bg-primary_color_lite cursor-pointer bg-white !text-text_color hover:!text-text_color sidebar_btn !h-[50px]"
          onClick={() => handleLogout()}
        >
          <div className="flex justify-center w-full h-full items-center ">
            <Image
              src="/assets/icons/logout_new.svg"
              alt="logout"
              preview={false}
              height={30}
              width={30}
            />
          </div>
        </div>
      ) : (
        <div className="px-4">
          <div
            className="w-full h-[50px] px-3 flex items-center !mt-2 rounded-[10px] hover:!bg-primary_color_lite cursor-pointer bg-white !text-text_color hover:!text-text_color sidebar_btn"
            onClick={() => handleLogout()}
          >
            <div className="w-full flex justify-between items-center">
              <div className="flex justify-start items-center gap-x-3">
                <div>
                  <Image
                    src="/assets/icons/logout_new.svg"
                    alt="logout"
                    preview={false}
                    height={30}
                    width={30}
                  />
                </div>
                <span className="w-full h-full text-[14px] font-medium text-[#5C5E64] leading-5">
                  Log Out
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Logout;
