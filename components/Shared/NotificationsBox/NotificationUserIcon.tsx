import { Image } from 'antd';
import React from 'react';

function NotificationUserIcon({
  imageData,
  classType,
}: {
  imageData: any;
  classType: string;
}) {
  let role: string | null = null;

  if (imageData?.role === 'STUDENT') {
    role = 'Student';
  } else if (imageData?.role === 'AGENT') {
    role = 'Agent';
  } else if (imageData?.role === 'TEACHER') {
    role = 'Teacher';
  } else if (imageData?.role === 'HR') {
    role = 'Hr';
  } else if (imageData?.role === 'SCHEDULER') {
    role = 'Scheduler';
  } else if (imageData?.role === 'MAIN_SCHEDULER') {
    role = 'MainScheduler';
  } else if (imageData?.role === 'ADMIN') {
    role = 'Admin';
  }

  const userData = role && imageData?.role ? (imageData as any)[role] : undefined;

  return (
    <div>
      {classType === 'MEETING' ? (
        <div>
          {imageData?.File?.url ? (
            <div className="!relative">
              <div className="rounded-full w-[30px] h-[30px] !bg-[#F2F2F2] flex justify-center items-center cursor-pointer relative" />
              <div className="rounded-full w-[30px] h-[30px] !bg-[#D9D9D9] flex justify-center items-center cursor-pointer absolute top-[3px] left-[7px]" />
              <div className="rounded-full w-[30px] h-[30px] flex justify-center items-center cursor-pointer absolute top-[5px] left-[13px]">
                <Image
                  src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${imageData?.File?.url}`}
                  height={30}
                  width={30}
                  preview={false}
                  className="rounded-full w-[30px] h-[30px] object-cover cursor-pointer"
                />
              </div>
            </div>
          ) : (
            <div className="!relative">
              <div className="rounded-full w-[30px] h-[30px] !bg-[#F2F2F2] !text-white text-[24px] font-semibold flex justify-center items-center cursor-pointer !relative bottom-[6px]" />
              <div className="rounded-full w-[30px] h-[30px] !bg-[#D9D9D9] !text-white text-[24px] font-semibold flex justify-center items-center cursor-pointer absolute bottom-[3px] left-[7px]" />
              <div className="rounded-full w-[30px] h-[30px] !bg-primary_color !text-white text-[14px] font-semibold flex justify-center items-center cursor-pointer absolute top-0 left-[13px]">
                {userData?.firstName?.slice(0, 1).toUpperCase()
                  || imageData?.username?.slice(0, 1).toUpperCase()}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="">
          {imageData?.File?.url ? (
            <Image
              src={`${process.env.NEXT_PUBLIC_BACKEND_URL}/${imageData?.File?.url}`}
              height={30}
              width={30}
              preview={false}
              className="rounded-full w-[30px] h-[30px] object-cover cursor-pointer relative left-[13px]"
            />
          ) : (
            <div className="rounded-full w-[30px] h-[30px] !bg-primary_color !text-white text-[14px] font-semibold flex justify-center items-center cursor-pointer relative left-[13px]">
              {userData?.firstName?.slice(0, 1).toUpperCase()
                || imageData?.username?.slice(0, 1).toUpperCase()}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default NotificationUserIcon;
