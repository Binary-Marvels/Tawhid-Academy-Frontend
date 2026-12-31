/* eslint-disable max-len */
// RateExperienceCard.tsx
import React, { useState } from 'react';
import { Button, Image } from 'antd';
import RateExperienceModal from './RateExperienceModal';
import { getLoginUser } from '../../../utils/loginUser';

function RateExperienceCard() {
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
    const { loginUserRole } = getLoginUser();
  return (
    <>
      <div
        className="flex flex-col justify-between h-full bg-[#F1AB1605] rounded-xl p-5"
        style={{ border: '1px solid #86868633' }}
      >
        <div className="flex gap-3">
          <div className="aspect-square w-[75px] h-[75px] rounded-full bg-[#F1AB161A] flex items-center justify-center">
            <Image src="/assets/icons/feedbackIcon.svg" preview={false} />
          </div>
          <div>
            <h3 className="text-[20px] leading-[20px] font-medium text-black mb-1">Feedback</h3>
            <p className="text-[14px] leading-[22px] font-normal text-[#202224]">
              We value your Feedback! Let us know how we can improve
              my Learning experience.
            </p>
            <Button
              onClick={() => setIsModalOpen(true)}
              disabled={loginUserRole !== 'STUDENT'}
              className="!bg-[#F1AB16] !border-none !text-white !font-medium text-[15px] leading-[100%] !rounded-[8px] !mt-4 px-[23px] py-[6px] !w-fit hover:!bg-[#F1AB16]"
            >
              Give Feedback
            </Button>
          </div>
        </div>
      </div>

      <RateExperienceModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </>
  );
}

export default RateExperienceCard;
