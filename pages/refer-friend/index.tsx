import React from 'react';
import Head from 'next/head';
import Image from 'next/image';
import ReferFriendPage from '../../components/StudentDashboard/ReferFriend/ReferFriendPage';

function Index() {
  return (
    <div className="w-full min-h-screen bg-[#F2F2F2]">
      <Head>
        <title>{`Refer a Friend - ${process.env.NEXT_PUBLIC_APP_NAME}`}</title>
      </Head>

      <div className="sticky top-0 z-10 flex h-[clamp(56px,8vw,68px)] w-full items-center gap-[clamp(10px,2vw,18px)] bg-white px-[clamp(12px,3vw,24px)] shadow-[0_1px_4px_rgba(0,0,0,0.08)]">
        <Image
          src="/assets/icons/login/logo.svg"
          alt="Logo"
          width={140}
          height={40}
          priority
          className="h-[clamp(26px,6vw,38px)] w-auto shrink-0"
        />

        <span className="h-[clamp(20px,4vw,28px)] w-[1px] shrink-0 bg-[#E5E5EA]" />

        <h1
          className="m-0 truncate font-roboto text-[clamp(16px,3.5vw,22px)] font-medium leading-[1.2]"
          style={{ color: '#2F2F2F' }}
        >
          Refer a Friend
        </h1>
      </div>

      <div className="px-[10px] py-[10px] pb-[20px]">
        <ReferFriendPage />
      </div>
    </div>
  );
}

export default Index;
