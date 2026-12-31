import React from 'react';

type MissionSectionProps = {
  RightColClass?: string;
};

// eslint-disable-next-line react/function-component-definition
function MissionSection({ RightColClass }: MissionSectionProps) {
  return (
    <div className={`flex flex-col items-left justify-center mt-[50px] ml-[80px] tabletlg:mt-[0] tabletlg:ml-[0] ${RightColClass ?? ''}`}>
      <div className="w-[135px] h-[28px] rounded-[45px] bg-[red] text-[#F1AB16] text-[13px] font-[500] leading-[25px] flex justify-center items-center tabletlg:mt-[50px] z-40 mission-btn">
        Our Mission
      </div>
      <p className="w-[248px] text-[10px] font[500] leading-[20px] text-[#4D5E80] text-left mt-2">
        Our mission is to create an engaging, intuitive, and child-friendly LMS
        dashboard that makes online learning fun, interactive, and accessible
        for kids. We strive to design a visually appealing and easy-to-navigate
        interface that fosters curiosity, creativity, and confidence in young
        learners.
      </p>
    </div>
  );
}

MissionSection.defaultProps = {
  RightColClass: '',
};

export default MissionSection;
