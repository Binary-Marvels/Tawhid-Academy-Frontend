// ReferFriendPage.tsx
import React from 'react';
import ReferralInformationForm from './ReferralInformationForm';
import HowItWorksSidebar from './HowItWorksSidebar';

function ReferFriendPage() {
  return (
    <div className="w-full h-full flex flex-col gap-[15px]">
      <div className="flex items-start gap-[15px] flex-col lgDesktopMin:flex-row w-full">
        <ReferralInformationForm />
        <HowItWorksSidebar />
      </div>
    </div>
  );
}

export default ReferFriendPage;
