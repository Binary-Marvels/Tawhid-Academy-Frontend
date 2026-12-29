/* eslint-disable max-len */
// RateTeacherCard.tsx
import React, { useState } from 'react';
import { Button, Image } from 'antd';
import { useRouter } from 'next/router';
import RateTeacherModal from '../RateTeacherModal';
import { getLoginUser } from '../../../utils/loginUser';

function RateTeacherCard() {
  const router = useRouter();
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const { loginUserRole } = getLoginUser();
  return (
    <>
      <div
        className="flex flex-col justify-between h-full bg-[#DCA41505] rounded-xl p-5"
        style={{ border: '1px solid #86868633' }}
      >
        <div className="flex gap-3">
          <div className="aspect-square w-[75px] h-[75px] rounded-full bg-[#DCA4151A] flex items-center justify-center">
            <Image src="/assets/icons/reviewIcon.svg" preview={false} />
          </div>
          <div>
            <h3 className="text-[20px] leading-[20px] font-medium text-black mb-1">Write a Review</h3>
            <p className="text-[14px] leading-[22px] font-normal text-[#202224]">
              Your review helps other parents choose the best learning experience for their children&apos;s.
            </p>
            <Button
              // onClick={() => setIsModalOpen(true)}
              onClick={() => router.push('/rate-teacher')}
              disabled={loginUserRole !== 'STUDENT'}
              className="!bg-[#DCA415] !border-none !text-white !font-medium text-[15px] leading-[100%] !rounded-[8px] !mt-4 px-[23px] py-[6px] !w-fit hover:!bg-[#DCA415]"
            >
              Write Review
            </Button>
          </div>
        </div>
      </div>
      <RateTeacherModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}

export default RateTeacherCard;
