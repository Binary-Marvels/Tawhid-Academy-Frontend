// HowItWorksSidebar.tsx
import React from 'react';
import { GiftOutlined, StarOutlined, TrophyOutlined } from '@ant-design/icons';
import { Image } from 'antd';

const howItWorksSteps = [
  { title: 'Send referral', description: "Submit your friend's details using this form." },
  { title: "We'll reach out", description: 'Our team will contact them and guide through the process.' },
  { title: 'You earn rewards', description: 'Earn exciting rewards when they enroll.' },
];

function HowItWorksSidebar() {
  return (
    <div className="w-full lgDesktopMin:w-[360px] flex flex-col gap-[15px] pb-[20px] shrink-0">
      {/* How Its Works */}
      <div
        className="rounded-[10px] p-[24px]"
        style={{ background: '#0293850D', border: '1px solid rgba(134, 134, 134, 0.2)', boxSizing: 'border-box' }}
      >
        <div className="flex items-center gap-[10px] mb-[24px]">
          <span
            className="flex items-center justify-center w-[36px] h-[36px] rounded-full shrink-0"
            style={{ background: 'rgba(21, 137, 114, 0.15)' }}
          >
            <GiftOutlined style={{ color: '#029385', fontSize: 18 }} />
          </span>
          <span className="text-[16px] font-semibold" style={{ color: '#029385' }}>
            How Its Works
          </span>
        </div>

        <div className="flex flex-col gap-[24px]">
          {howItWorksSteps.map((step, i) => (
            <div key={step.title} className="flex gap-[12px] relative">
              {i < howItWorksSteps.length - 1 && (
              <div
                className="absolute"
                style={{
              left: 10, top: 22, bottom: -24, width: 1.5, background: '#D9D9D9',
            }}
              />
        )}
              <span
                className="flex items-center justify-center w-[22px] h-[22px] rounded-full text-white text-[12px] shrink-0"
                style={{ background: '#029385', position: 'relative' }}
              >
                {i + 1}
              </span>
              <div>
                <div className="text-[14px] font-semibold text-black">{step.title}</div>
                <div className="text-[13px] text-[#666666]">{step.description}</div>
              </div>
            </div>
    ))}
        </div>

        <div
          className="mt-[24px] pt-[16px] flex items-center gap-[8px] text-[13px] text-[#666666]"
          style={{ borderTop: '1px solid rgba(134, 134, 134, 0.2)' }}
        >
          <StarOutlined style={{ color: '#FBB540', fontSize: 18 }} className="shrink-0" />
          <span>Thanks you for helping others learn and grow with Tawhid Academy!</span>
        </div>
      </div>
      {/* Referral Rewards */}
      <div
        className="flex items-center gap-[12px] rounded-[10px] p-[15px] bg-white"
        style={{ border: '1px solid rgba(134, 134, 134, 0.2)', boxSizing: 'border-box' }}
      >
        <span
          className="flex items-center justify-center w-[40px] h-[40px] rounded-full shrink-0"
          style={{ background: 'rgba(247, 144, 41, 0.1)' }}
        >
          <TrophyOutlined style={{ color: '#F79029', fontSize: 18 }} />
        </span>
        <div className="text-[13px] text-black">
          <span className="font-semibold">Referral Rewards: </span>
          £10 OFF per student enrolled on your next month fee.
        </div>
      </div>

      {/* Quick Action */}
      <div
        className="rounded-[10px] p-[24px] bg-white flex flex-col items-center justify-center gap-[16px] text-center"
        style={{ border: '1px solid rgba(134, 134, 134, 0.2)', boxSizing: 'border-box' }}
      >
        <Image
          src="/assets/images/students.svg"
          preview={false}
          alt="Quick action"
          width={219}
          height={166}
        />

        <div className="flex flex-col gap-[6px]">
          <span className="font-semibold text-base">Referral Rewards</span>
          <span className="text-sm text-gray-600">
            £10 OFF per student enrolled on your next month fee.
          </span>
        </div>
      </div>
    </div>
  );
}

export default HowItWorksSidebar;
