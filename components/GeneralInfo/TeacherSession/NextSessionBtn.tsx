import { Button } from 'antd';
import React from 'react';
import { useMutation } from 'react-query';
import { useRouter } from 'next/router';
import { customMessage as message } from '../../Shared/CustomMessage/CustomMessage';
import { useStore } from '../../../store/store';
import { startSession } from '../../../services/session';

export default function NextSessionBtn() {
  const router = useRouter();

  const hasNextSession = useStore((state: any) => state.hasNextSession);
  const nextSessionApiData = useStore((state) => state.nextSessionApiData);
  const { mutate, isLoading } = useMutation(() => startSession(nextSessionApiData), {
    onSuccess: (res) => {
      if (res?.slotId) {
        router.push(`/lessons/teacher-session?id=${res.slotId}`);
      } else {
        message.error('Missing slot ID');
      }
    },
    onError: (err: any) => {
      message.error(err?.response?.data?.message);
    },
  });
  return (
    <Button
      className="px-[15px] py-[6px] rounded-[4.5px] space-x-[3px] text-[#8E8E93] font-[500] h-[36px] text-[14px] leading-[100%]"
      disabled={!hasNextSession}
      onClick={() => mutate()}
      loading={isLoading}
    >
      Next Session
      <span className="!text-[25px] text-[#8E8E93]">→</span>
    </Button>
  );
}
