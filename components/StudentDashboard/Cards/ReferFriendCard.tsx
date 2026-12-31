import React from 'react';
import { useRouter } from 'next/router';
import { Button, Image } from 'antd';
import { encryptReferData } from '../../../utils/referFriendData';
import { getLoginUser } from '../../../utils/loginUser';

interface ReferFriendCardProps {
  userId?: number;
  referrerName?: string;
}

function ReferFriendCard({ userId, referrerName }: ReferFriendCardProps) {
  const router = useRouter();
  const { loginUserRole } = getLoginUser();

  const handleReferClick = () => {
    const encryptedData = encryptReferData({
      userId: userId?.toString() ?? '',
      referrerName: referrerName ?? '',
    });

    router.push({
      pathname: '/refer-friend',
      query: {
        data: encryptedData,
      },
    });
  };

  return (
    <div
      className="flex flex-col justify-between h-full bg-[#359FF305] rounded-xl p-5"
      style={{ border: '1px solid #86868633' }}
    >
      <div className="flex gap-3">
        <div className="aspect-square w-[75px] h-[75px] rounded-full bg-[#359FF31A] flex items-center justify-center">
          <Image src="/assets/icons/referFriend.svg" preview={false} />
        </div>
        <div>
          <h3 className="text-[20px] leading-[20px] font-medium text-black mb-1">Refer a Friend</h3>
          <p className="text-[14px] leading-[22px] font-normal text-[#202224]">
            Refer your friend and earn an exciting rewards when they join Tawhid Academy.
          </p>
          <Button
            onClick={handleReferClick}
            disabled={loginUserRole === 'TEACHER'}
            className="!bg-[#359FF3] !border-none !text-white !font-medium text-[15px] leading-[100%] !rounded-[8px] !mt-4 px-[23px] py-[6px] !w-fit hover:!bg-[#359FF3]"
          >
            Refer Now
          </Button>
        </div>
      </div>
    </div>
  );
}

ReferFriendCard.defaultProps = {
  userId: undefined,
  referrerName: '',
};

export default ReferFriendCard;
